// Thin bridge between the browser and the Network class (Network.cpp is unchanged).
#include "Network.h"
#include <sstream>
#include <string>
#include <vector>

static Network net;
static std::vector<double> last_output(10, 0.0);
static float input_buf[784];
static char *text_buf = nullptr;

extern "C" {

// JS writes the contents of weights_and_biases.txt into this buffer
__attribute__((export_name("alloc_text"))) char *alloc_text(int n) {
    delete[] text_buf;
    text_buf = new char[n + 1];
    text_buf[n] = 0;
    return text_buf;
}

// Parse the format written by handwritten_digits_test.cpp
__attribute__((export_name("load_model"))) int load_model() {
    std::istringstream in(text_buf);
    int layers; in >> layers;
    std::vector<std::vector<double>> biases(layers);
    for (int i = 0; i < layers; i++) {
        int n; in >> n; biases[i].resize(n);
        for (int j = 0; j < n; j++) in >> biases[i][j];
    }
    std::vector<std::vector<std::vector<double>>> weights(layers);
    for (int i = 0; i < layers; i++) {
        int r, c; in >> r >> c;
        weights[i].assign(r, std::vector<double>(c));
        for (int j = 0; j < r; j++) for (int k = 0; k < c; k++) in >> weights[i][j][k];
    }
    if (in.fail()) return 0;
    net.set_biases(biases);
    net.set_weights(weights);
    return 1;
}

__attribute__((export_name("input_ptr"))) float *input_ptr() { return input_buf; }

// Runs Network::feed_forward on 784 pixels (0..1), returns predicted digit
__attribute__((export_name("predict"))) int predict() {
    std::vector<double> in(input_buf, input_buf + 784);
    last_output = net.feed_forward(in);
    return net.argmax(last_output);
}

__attribute__((export_name("output"))) double output(int i) { return last_output[i]; }
}

// Ubuntu's wasm32 libc++abi references these but WASI has no exceptions;
// they're only reached on out-of-memory, so just abort.
extern "C" void *__cxa_allocate_exception(unsigned long) { __builtin_trap(); }
extern "C" void __cxa_throw(void *, void *, void (*)(void *)) { __builtin_trap(); }
