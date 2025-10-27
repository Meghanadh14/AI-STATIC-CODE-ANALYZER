import sys
import subprocess
import tempfile
import os
import re  # NEW: For finding Java class names
import shutil  # NEW: For cleaning up Java temp folders
from flask import Flask, request, jsonify
from flask_cors import CORS

# --- IMPORTANT ---
# This line tells the server where to find your 'antlr' folder.
sys.path.append('route1_antlr_multi') 

# --- Import all three of our analyzers ---
try:
    from antlr.drivers.java_driver import analyze_java_code
    from antlr.drivers.c_driver import analyze_c_code
    from antlr.drivers.cpp_driver import analyze_cpp_code
except ImportError as e:
    print(f"Error: Could not import drivers. Make sure 'route1_antlr_multi' is correct.")
    print(f"Details: {e}")
    sys.exit(1)

# =================================================================
# NEW: EXECUTION FUNCTIONS
# =================================================================

def execute_c_code(code_string):
    """Compiles and runs a string of C code, returning its output."""
    with tempfile.NamedTemporaryFile(mode='w', suffix='.c', delete=False) as source_file:
        source_file.write(code_string)
        source_path = source_file.name

    exec_path = os.path.join(tempfile.gettempdir(), "temp_app")

    try:
        # Step 1: Compile
        compile_process = subprocess.run(
            ['clang', source_path, '-o', exec_path],
            capture_output=True, text=True, timeout=5
        )
        if compile_process.returncode != 0:
            return {"error": f"Compilation Failed:\n{compile_process.stderr}"}

        # Step 2: Run
        run_process = subprocess.run(
            [exec_path],
            capture_output=True, text=True, timeout=5
        )
        if run_process.returncode != 0:
            return {"error": f"Runtime Error:\n{run_process.stderr}"}

        # Step 3: Success
        return {"output": run_process.stdout}
    except Exception as e:
        return {"error": f"An unexpected error occurred: {str(e)}"}
    finally:
        # Step 4: Clean up
        if os.path.exists(source_path):
            os.remove(source_path)
        if os.path.exists(exec_path):
            os.remove(exec_path)

# NEW: C++ Executor
def execute_cpp_code(code_string):
    """Compiles and runs a string of C++ code, returning its output."""
    with tempfile.NamedTemporaryFile(mode='w', suffix='.cpp', delete=False) as source_file:
        source_file.write(code_string)
        source_path = source_file.name

    exec_path = os.path.join(tempfile.gettempdir(), "temp_app_cpp")

    try:
        # Step 1: Compile (using clang++)
        compile_process = subprocess.run(
            ['clang++', source_path, '-o', exec_path],  # Using clang++
            capture_output=True, text=True, timeout=5
        )
        if compile_process.returncode != 0:
            return {"error": f"Compilation Failed:\n{compile_process.stderr}"}

        # Step 2: Run
        run_process = subprocess.run(
            [exec_path],
            capture_output=True, text=True, timeout=5
        )
        if run_process.returncode != 0:
            return {"error": f"Runtime Error:\n{run_process.stderr}"}

        # Step 3: Success
        return {"output": run_process.stdout}
    except Exception as e:
        return {"error": f"An unexpected error occurred: {str(e)}"}
    finally:
        # Step 4: Clean up
        if os.path.exists(source_path):
            os.remove(source_path)
        if os.path.exists(exec_path):
            os.remove(exec_path)

# NEW: Java Executor
def execute_java_code(code_string):
    """Compiles and runs a string of Java code, returning its output."""
    
    # Java is special: filename MUST match the public class name.
    # We use a simple regex to find the public class name.
    match = re.search(r'public\s+class\s+(\w+)', code_string)
    if not match:
        return {"error": "Compilation Failed:\nNo public class found in the code."}
    
    class_name = match.group(1)
    temp_dir = tempfile.mkdtemp()
    source_path = os.path.join(temp_dir, f"{class_name}.java")

    try:
        # Write the .java file
        with open(source_path, 'w') as f:
            f.write(code_string)

        # Step 1: Compile (using javac)
        # We run this from *inside* the temp directory
        compile_process = subprocess.run(
            ['javac', source_path],
            cwd=temp_dir,
            capture_output=True, text=True, timeout=5
        )
        if compile_process.returncode != 0:
            return {"error": f"Compilation Failed:\n{compile_process.stderr}"}

        # Step 2: Run (using java)
        # We run 'java ClassName', not 'java FileName.java'
        run_process = subprocess.run(
            ['java', class_name],
            cwd=temp_dir,  # Run from the folder containing the .class file
            capture_output=True, text=True, timeout=5
        )
        if run_process.returncode != 0:
            return {"error": f"Runtime Error:\n{run_process.stderr}"}

        # Step 3: Success
        return {"output": run_process.stdout}
    except Exception as e:
        return {"error": f"An unexpected error occurred: {str(e)}"}
    finally:
        # Step 4: Clean up the entire temporary directory
        if os.path.exists(temp_dir):
            shutil.rmtree(temp_dir)

# =================================================================
# FLASK APP
# =================================================================

app = Flask(__name__)
CORS(app) 

# --- Helper function for handling requests ---
def handle_analysis(code_string, analysis_function):
    """A generic function to run any of our analyzers."""
    try:
        analysis_result = analysis_function(code_string)
        return jsonify(analysis_result)
    except Exception as e:
        print(f"Error during analysis: {e}") 
        return jsonify({"error": f"Analysis failed: {str(e)}"}), 500

def get_code_from_request():
    """Gets the 'code' string from the JSON request."""
    data = request.get_json()
    if not data or "code" not in data:
        return None
    return data["code"]

# --- Endpoint 1: Java (UPDATED) ---
@app.route("/analyze-java", methods=["POST"])
def handle_java_analysis():
    code_string = get_code_from_request()
    if code_string is None:
        return jsonify({"error": "No 'code' field provided"}), 400
    
    # Step 1: Analyze
    analysis_result = analyze_java_code(code_string)
    
    # Step 2: If errors, return them
    if analysis_result.get("errors"):
        return jsonify(analysis_result)
        
    # Step 3: If no errors, execute
    execution_result = execute_java_code(code_string)
    return jsonify(execution_result)

# --- Endpoint 2: C (UPDATED) ---
@app.route("/analyze-c", methods=["POST"])
def handle_c_analysis():
    code_string = get_code_from_request()
    if code_string is None:
        return jsonify({"error": "No 'code' field provided"}), 400
    
    # Step 1: Analyze
    analysis_result = analyze_c_code(code_string)
    
    # Step 2: If errors, return them
    if analysis_result.get("errors"):
        return jsonify(analysis_result)
        
    # Step 3: If no errors, execute
    execution_result = execute_c_code(code_string)
    return jsonify(execution_result)

# --- Endpoint 3: C++ (UPDATED) ---
@app.route("/analyze-cpp", methods=["POST"])
def handle_cpp_analysis():
    code_string = get_code_from_request()
    if code_string is None:
        return jsonify({"error": "No 'code' field provided"}), 400
    
    # Step 1: Analyze
    analysis_result = analyze_cpp_code(code_string)
    
    # Step 2: If errors, return them
    if analysis_result.get("errors"):
        return jsonify(analysis_result)
        
    # Step 3: If no errors, execute
    execution_result = execute_cpp_code(code_string)
    return jsonify(execution_result)


if __name__ == "__main__":
    print("Starting analysis server on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)