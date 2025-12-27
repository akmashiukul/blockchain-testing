#!/bin/bash

# --- CONFIGURATION ---
NODE_URL="http://localhost:3000"
GANACHE_URL="http://127.0.0.1:7545"
# Dummy address for testing logic
DUMMY_ADDR="0xCA678b68CbFD75B4E2Ff67d6Bc3aee27A4E5AA0d"

echo "==================================================="
echo "       THOROUGH PORT ANALYSIS REPORT               "
echo "==================================================="

# ---------------------------------------------------------
# TEST 1: RAW TCP CONNECTION
# ---------------------------------------------------------
echo ""
echo "[LEVEL 1] Checking Raw TCP Connection..."

# Function to check port status
check_port() {
    host=$1
    port=$2
    name=$3
    # Timeout set to 1 second to prevent hanging
    timeout 1 bash -c "cat < /dev/null > /dev/tcp/$host/$port" 2>/dev/null
    if [ $? -eq 0 ]; then
        echo " - $name Port $port : OPEN"
    else
        echo " - $name Port $port : CLOSED or BLOCKED"
    fi
}

check_port "localhost" "3000" "Node Server"
check_port "127.0.0.1" "7545" "Ganache Blockchain"


# ---------------------------------------------------------
# TEST 2: BLOCKCHAIN DIRECT LATENCY
# ---------------------------------------------------------
echo ""
echo "[LEVEL 2] Direct Blockchain Latency Port 7545..."

# Send raw JSON-RPC command
ganache_time=$(curl -s -w "%{time_total}" -o /dev/null \
-X POST -H "Content-Type: application/json" \
--data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
$GANACHE_URL)

echo " - Ganache Response Time: ${ganache_time}s"


# ---------------------------------------------------------
# TEST 3: API PROCESSING LATENCY
# ---------------------------------------------------------
echo ""
echo "[LEVEL 3] Application Processing Latency Port 3000..."

# Check Read-Only endpoint
api_time=$(curl -s -w "%{time_total}" -o /dev/null \
http://localhost:3000/check-user/$DUMMY_ADDR)

echo " - Node API Response Time: ${api_time}s"


# ---------------------------------------------------------
# CONCLUSION
# ---------------------------------------------------------
echo ""
echo "==================================================="
echo "                  ANALYSIS SUMMARY                 "
echo "==================================================="

# Use AWK for math because it is safer than 'bc' in Git Bash
overhead=$(awk "BEGIN {print $api_time - $ganache_time}")

echo "Direct Blockchain Time : ${ganache_time}s"
echo "Total App Request Time : ${api_time}s"
echo "Server Processing Overhead: ~${overhead}s"
echo ""
echo "INTERPRETATION:"
echo "1. Blockchain Time high? -> Ganache is overloaded."
echo "2. Overhead high? -> server.js logic is slow."
echo "==================================================="