cd "$(dirname "$0")/.."; source tools/env.sh
blood build td --emit cdylib --target wasm32-unknown-unknown -o web/td.wasm
