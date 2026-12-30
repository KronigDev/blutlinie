# Portable Toolchain: `source tools/env.sh`. Erwartet blood/ und llvm/ in ../.toolchain
# oder im Ordner aus $BLUTLINIE_TOOLCHAIN. Der Cache darf nicht im Repo liegen, das lehnt Blood ab.
R="${BLUTLINIE_TOOLCHAIN:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && (pwd -W 2>/dev/null || pwd))/.toolchain}"
X=""; [ -f "$R/blood/bin/blood.exe" ] && X=".exe"
export BLOOD_CACHE_DIR="$R/cache"
export BLOOD_CC="$R/llvm/bin/clang$X"
export BLOOD_WASM_LD="$R/llvm/bin/wasm-ld$X"
blood() { "$R/blood/bin/blood$X" "$@"; }
