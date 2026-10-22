#!/bin/sh

# Compile and start the Sharetea POS GUI.
# Requires Java 17+

set -e

cd "$(dirname "$0")/.."

CP="lib/postgresql-42.7.4.jar"

mkdir -p out
javac -d out -cp "$CP" src/*.java
java -cp "out:$CP" PosApp "${1:-db.properties}"