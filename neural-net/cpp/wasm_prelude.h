// Force-included before Network.cpp: pull in std headers first, then
// turn `throw X;` into a trap (WASI libc++ has no exception support).
#include <vector>
#include <stdexcept>
#include <iostream>
#include <random>
#include <cmath>
#include <algorithm>
#include <sstream>
#include <string>
#define throw __builtin_trap(),
