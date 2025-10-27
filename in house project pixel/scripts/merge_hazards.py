#!/usr/bin/env python3
import argparse
import os
from pathlib import Path
import sys

try:
    import pandas as pd
except Exception as e:
    sys.stderr.write("This script requires pandas. Install with: pip install pandas pyarrow\n")
    raise

# Default locations discovered
DEFAULT_ARCHIVE_DIR = "/Users/dsaket/Downloads/archive (1)"
DEFAULT_DATASETS_DIR = "/Users/dsaket/Downloads/datasets "  # note the trailing space in the folder name

# Columns to keep from each source (adjusted to clear names and physics relevance)
# Prefer GSM magnetic components for coupling with Earth.
SOLAR_WIND_KEEP = [
    "bx_gsm", "by_gsm", "bz_gsm",  # IMF vector (GSM)
    "bt",                             # magnetic field magnitude (nT)
    "density",                        # proton density (cm^-3)
    "speed",                          # bulk speed (km/s)
    "temperature",                    # (K)
]
SAT_POS_KEEP = [
    "gse_x_ace", "gse_y_ace", "gse_z_ace",
    "gse_x_dscovr", "gse_y_dscovr", "gse_z_dscovr",
]
SUNSPOTS_KEEP = ["smoothed_ssn"]
LABELS_KEEP = ["dst"]

# We will merge on period + a normalized timedelta in seconds to avoid string-format mismatches
KEYS = ["period", "td_seconds"]


def _normalize_keys(df: "pd.DataFrame") -> "pd.DataFrame":
    # Create td_seconds from whatever timedelta string format exists
    td = pd.to_timedelta(df["timedelta"], errors="coerce")
    # Some files may have just like "0 days" which parses fine, others have HH:MM:SS
    df = df.copy()
    df["td_seconds"] = td.dt.total_seconds().astype("Int64")
    return df


def read_csv_subset(path: Path, keep_cols: list[str], prefix: str | None = None) -> pd.DataFrame:
    df = pd.read_csv(path, dtype={"period": "string", "timedelta": "string"})
    df = _normalize_keys(df)
    use_cols = [c for c in keep_cols if c in df.columns]
    missing = sorted(set(keep_cols) - set(use_cols))
    if missing:
        print(f"[warn] {path.name}: missing columns ignored: {missing}")
    cols = KEYS + use_cols
    df = df[cols]
    if prefix:
        rename_map = {c: f"{prefix}{c}" for c in use_cols}
        df = df.rename(columns=rename_map)
    return df


def main():
    p = argparse.ArgumentParser(description="Merge satellite magnetic and environmental datasets for hazards modeling.")
    p.add_argument("--archive-dir", default=DEFAULT_ARCHIVE_DIR, help="Directory containing labels.csv, solar_wind.csv, satellite_pos.csv, sunspots.csv")
    p.add_argument("--datasets-dir", default=DEFAULT_DATASETS_DIR, help="Directory containing extra datasets (optional)")
    p.add_argument("--how", default="inner", choices=["inner", "left", "outer"], help="Join type when merging with features")
    p.add_argument("--outdir", default="data", help="Output directory for merged files")
    args = p.parse_args()

    arch = Path(args.archive_dir)
    if not arch.exists():
        sys.exit(f"Archive dir not found: {arch}")

    labels_p = arch / "labels.csv"
    sw_p = arch / "solar_wind.csv"
    sp_p = arch / "satellite_pos.csv"
    ss_p = arch / "sunspots.csv"

    for pth in [labels_p, sw_p, sp_p, ss_p]:
        if not pth.exists():
            sys.exit(f"Missing required file: {pth}")

    print("Reading labels…")
    labels_raw = pd.read_csv(labels_p, dtype={"period": "string", "timedelta": "string"})
    labels = _normalize_keys(labels_raw)
    labels["timedelta_str"] = labels_raw["timedelta"]
    labels = labels[KEYS + ["timedelta_str"] + [c for c in LABELS_KEEP if c in labels.columns]]

    print("Reading solar_wind…")
    sw = read_csv_subset(sw_p, SOLAR_WIND_KEEP, prefix="sw_")
    # Rename with clear names and units
    sw = sw.rename(columns={
        "sw_bx_gsm": "sw_mag_bx_gsm_nT",
        "sw_by_gsm": "sw_mag_by_gsm_nT",
        "sw_bz_gsm": "sw_mag_bz_gsm_nT",
        "sw_bt": "sw_mag_bt_nT",
        "sw_density": "sw_density_pcc",
        "sw_speed": "sw_speed_kms",
        "sw_temperature": "sw_temperature_K",
    })
    # Derived features
    import numpy as np
    if {"sw_mag_bx_gsm_nT","sw_mag_by_gsm_nT","sw_mag_bz_gsm_nT"}.issubset(sw.columns):
        sw["sw_mag_b_total_nT"] = np.sqrt(sw["sw_mag_bx_gsm_nT"]**2 + sw["sw_mag_by_gsm_nT"]**2 + sw["sw_mag_bz_gsm_nT"]**2)
    if {"sw_density_pcc","sw_speed_kms"}.issubset(sw.columns):
        # Dynamic pressure (nPa): 1.6726e-6 * n(cm^-3) * V(km/s)^2
        sw["sw_dynamic_pressure_nPa"] = 1.6726e-6 * sw["sw_density_pcc"] * (sw["sw_speed_kms"]**2)

    print("Reading satellite_pos…")
    sp = read_csv_subset(sp_p, SAT_POS_KEEP, prefix="sp_")
    sp = sp.rename(columns={
        "sp_gse_x_ace": "ace_gse_x_km",
        "sp_gse_y_ace": "ace_gse_y_km",
        "sp_gse_z_ace": "ace_gse_z_km",
        "sp_gse_x_dscovr": "dscovr_gse_x_km",
        "sp_gse_y_dscovr": "dscovr_gse_y_km",
        "sp_gse_z_dscovr": "dscovr_gse_z_km",
    })

    print("Reading sunspots…")
    ss = read_csv_subset(ss_p, SUNSPOTS_KEEP, prefix="ss_")
    ss = ss.rename(columns={"ss_smoothed_ssn": "sunspot_smoothed_ssn"})

    print("Merging…")
    df = labels.copy()
    df = df.rename(columns={"dst": "dst_index_nT"})
    for name, part in [("solar_wind", sw), ("satellite_pos", sp), ("sunspots", ss)]:
        before = len(df)
        df = df.merge(part, on=KEYS, how=args.how)
        print(f"  merged {name}: {before} -> {len(df)} rows")

    outdir = Path(args.outdir)
    outdir.mkdir(parents=True, exist_ok=True)
    csv_path = outdir / "merged.csv"
    parquet_path = outdir / "merged.parquet"

    df.to_csv(csv_path, index=False)
    try:
        df.to_parquet(parquet_path, index=False)
    except Exception as e:
        print(f"[warn] Could not write parquet (install pyarrow): {e}")

    # Write a brief schema summary
    with open(outdir / "merged.schema.txt", "w") as f:
        f.write("Columns in merged dataset (with units where applicable):\n")
        for c in df.columns:
            f.write(f"- {c}\n")

    print(f"Saved: {csv_path} ({df.shape[0]} rows, {df.shape[1]} cols)")
    if parquet_path.exists():
        print(f"Saved: {parquet_path}")

    # Also create a user-facing file with the requested schema
    from datetime import datetime, timezone, timedelta
    ts = pd.to_datetime("1970-01-01T00:00:00Z") + pd.to_timedelta(df["td_seconds"].fillna(0).astype(float), unit="s")
    final = pd.DataFrame({
        "timestamp": ts.dt.tz_convert(None).dt.strftime("%Y-%m-%d %H:%M:%S"),
        "latitude": pd.NA,
        "longitude": pd.NA,
        "magnetic_field_1": df.get("sw_mag_bz_gsm_nT"),
        "magnetic_field_2": df.get("sw_mag_bt_nT"),
        "temperature": df.get("sw_temperature_K"),
        "precipitation": pd.NA,
        "humidity": pd.NA,
        "disaster_type": "",
        "damage_level": "",
        "image_path": "",
    })
    final["occurrence_date"] = pd.to_datetime(final["timestamp"]).dt.date.astype(str)
    final_path = outdir / "final_merged.csv"
    final.to_csv(final_path, index=False)
    print(f"Saved: {final_path} ({final.shape[0]} rows, {final.shape[1]} cols)")


if __name__ == "__main__":
    main()
