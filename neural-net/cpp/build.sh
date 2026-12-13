#!/bin/sh
# Compiles the unmodified Network.cpp + wasm_api.cpp to WebAssembly.
# Needs Ubuntu packages: clang lld wasi-libc libc++-18-dev-wasm32 libclang-rt-18-dev-wasm32
# WASI's libc++ has no exception support, so `throw X` is turned into a trap (see wasm_prelude.h).
clang++ --target=wasm32-wasi -O2 -mexec-model=reactor -fno-exceptions \
  -include wasm_prelude.h \
  -isystem /usr/lib/llvm-18/include/wasm32-wasi/c++/v1 -isystem /usr/include/wasm32-wasi \
  -L/usr/lib/llvm-18/lib/wasm32-wasi -L/usr/lib/wasm32-wasi \
  -Wl,--strip-all -o network.wasm Network.cpp wasm_api.cpp -lc++abi
