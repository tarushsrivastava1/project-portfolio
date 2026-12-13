#include "Network.h"
#include <iostream>
#include <vector> // Container
#include <random> // For shuffle and generating random weights and biases
#include <cmath> // For exponential
#include <algorithm> // For shuffle

using namespace std;

// Initialising random generator for randomly assigned weights and biases
std::random_device rd;
std::mt19937 gen(rd());

// Base network constructor
Network::Network() {
    vector<int> blank_layers = {}; // Creates empty layers
    layers = blank_layers;

    vector<double> blank_weights_biases = {}; // Creates empty weights and biases
    layers_num = 0;
}

// Network constructor with custom layers
Network::Network(vector<int> chosen_layers) {
    layers = chosen_layers; 
    layers_num = layers.size();

    std::normal_distribution<double> dist(0,1);
    
    // Assigning layers random weights and biases
    for (int i = 0; i < layers.size()-1; i++) {
        // Initialising weights and biases for each layer
        vector<vector<double>> curr_layer_weights = {};
        vector<double> curr_layer_biases = {};

        // Generating weights and biases randomly
        for (int j = 0; j < layers[i+1]; j++) {
            vector<double> curr_node_weights = {};

            for (int k = 0; k < layers[i]; k++) {
                curr_node_weights.push_back(dist(gen));
            }
            curr_layer_biases.push_back(dist(gen));
            curr_layer_weights.push_back(curr_node_weights);
        }

        biases.push_back(curr_layer_biases);
        weights.push_back(curr_layer_weights);
    }
    
}

// Setter function for weights in Network object
void Network::set_weights(vector<vector<vector<double>>> new_weights) {
    weights = new_weights;
}

// Getter function for weights in Network object
vector<vector<vector<double>>> Network::get_weights() {
    return weights;
}

// Setter function for biases in Network object
void Network::set_biases(vector<vector<double>> new_biases) {
    biases = new_biases;
}

// Getter function for biases in Network object
vector<vector<double>> Network::get_biases() {
    return biases;
}

// Sigmoid function 
double Network::sigmoid(double z) {
    return 1/(1+exp(-z));
}

// Sigmoid function on every element of vector
vector<double> Network::sigmoid_vector(vector<double> z_vector) {
    for (int i = 0; i < z_vector.size(); i++) {
        z_vector[i] = sigmoid(z_vector[i]);
    }
    return z_vector;
}

// Derivative of sigmoid function
double Network::sigmoid_derivative(double z) {
    return sigmoid(z)*(1-sigmoid(z));
}

// Derivative of sigmoid function on every element of vector
vector<double> Network::sigmoid_derivative_vector(vector<double> z_vector) {
    for (int i = 0; i < z_vector.size(); i++) {
        z_vector[i] = sigmoid_derivative(z_vector[i]);
    }
    return z_vector;
}

// Feed forward input data into Network
vector<double> Network::feed_forward(vector<double> input) {
    // For each later, find sigmoid with each input
    for (int i = 0; i < biases.size(); i++) {
        input = sigmoid_vector(dot_product_bias(weights[i],input,i));
    }

    return input;
}

// Dot product of matrix and vector, following convential matrix multiplication
vector<double> Network::dot_product(vector<vector<double>> a, vector<double> b) {
    // Matrix/Vector need to be same size ((A x b) x (b x 1))
    if (a[0].size() != b.size()) {
        throw invalid_argument("Dot product has incorrect size");
    }

    // Multiply each pair of elements, row-by-row, and add to rolling sum
    vector<double> out = {};
    for (int i = 0; i < a.size(); i++) {
        double dot_product = 0; 
        for (int j = 0; j < a[i].size(); j++) {
            dot_product = a[i][j] * b[j] + dot_product;
        }
        out.push_back(dot_product);
    }
    return out;
}

vector<double> Network::dot_product_bias(vector<vector<double>> a, vector<double> b, int layer) {
    // Matrix/Vector need to be same size ((A x b) x (b x 1))
    if (a[0].size() != b.size()) {
        throw invalid_argument("Dot product has incorrect size");
    }
    // Multiply each pair of elements, row-by-row, and add to rolling sum, and add bias
    vector<double> out = {};
    for (int i = 0; i < a.size(); i++) {
        double dot_product = 0; 
        for (int j = 0; j < a[i].size(); j++) {
            dot_product = a[i][j] * b[j] + dot_product;
        }
        out.push_back(dot_product + biases[layer][i]);
    }
    return out;
}

// Stochastic gradient descent to reduce the loss function and, hence, train the model
void Network::stochastic_gradient_descent(vector<pair<vector<double>,vector<double>>> training_data, int epochs, int mini_batch_size, double learning_rate) {
    int n = training_data.size();
    cout << "Backpropagating..." << endl;
    
    // Backpropagate for number of epochs
    for (int i = 0; i < epochs; i++) {
        
        // Shuffle data for randomness
        shuffle(training_data.begin(), training_data.end(), gen);
        
        // Split data into mini batches 
        vector<vector<pair<vector<double>,vector<double>>>> mini_batches;
        for (int j = 0; j < n; j = j + mini_batch_size) {
            vector<pair<vector<double>,vector<double>>> mini_batch;
            for (int k = j; k < min(j+mini_batch_size,n); k++) {
                mini_batch.push_back(training_data[k]);
            }
            mini_batches.push_back(mini_batch);
        }
        
        // Train network based on mini batch
        int mini_batch_done = 1;
        for (vector<pair<vector<double>,vector<double>>> mini_batch : mini_batches) {
            cout << "Epoch " << i+1 << "/" << epochs << ". Mini batch: " << mini_batch_done << "/" << mini_batches.size() << " ";
            mini_batch_done++;
            update_mini_batch(mini_batch,learning_rate);
            cout << "Accuracy: " << (evaluate(mini_batch) * 100)/mini_batch.size() << "% " << endl;
        }
    }
}

// Train network based on mini batch
void Network::update_mini_batch(vector<pair<vector<double>,vector<double>>> mini_batch, double learning_rate) {
    vector<vector<vector<double>>> gradient_weights = weights;
    vector<vector<double>> gradient_biases = biases;

    // Initialise gradient of weights and biases 
    for (int i = 0; i < gradient_weights.size(); i++) {
        for (int j = 0; j < gradient_weights[i].size(); j++) {
            for (int k = 0; k < gradient_weights[i][j].size(); k++) {
                gradient_weights[i][j][k] = 0;
            }
            gradient_biases[i][j] = 0;
        }
    }

    
    for (int i = 0; i < mini_batch.size(); i++) {
        // Find the difference in weights and biases through backpropagation
        pair<vector<vector<vector<double>>>,vector<vector<double>>> delta_weights_biases = backprop(mini_batch[i].first,mini_batch[i].second);
        vector<vector<vector<double>>> delta_weights = delta_weights_biases.first;
        vector<vector<double>> delta_biases = delta_weights_biases.second;

        // Add delta to gradient of weights and biases
        for (int j = 0; j < gradient_weights.size(); j++) {
            for (int k = 0; k < gradient_weights[j].size(); k++) {
                for (int l = 0; l < gradient_weights[j][k].size(); l++) {
                    gradient_weights[j][k][l] = gradient_weights[j][k][l] + delta_weights[j][k][l];
                }
                gradient_biases[j][k] = gradient_biases[j][k] + delta_biases[j][k];
            }
        }
    }

    // Reduce weights and biases by the delta, at the speed of the learning rate
    for (int j = 0; j < gradient_weights.size(); j++) {
        for (int k = 0; k < gradient_weights[j].size(); k++) {
            for (int l = 0; l < gradient_weights[j][k].size(); l++) {
                weights[j][k][l] = weights[j][k][l] - (learning_rate/mini_batch.size())*gradient_weights[j][k][l];
            }
            biases[j][k] = biases[j][k] - (learning_rate/mini_batch.size())*gradient_biases[j][k];
        }
    }
}

// Backpropagate through network
pair<vector<vector<vector<double>>>,vector<vector<double>>> Network::backprop(vector<double> input, vector<double> output) {
    vector<vector<vector<double>>> gradient_weights = weights;
    vector<vector<double>> gradient_biases = biases;
    
    // Initialise gradient of weights and biases
    for (int i = 0; i < gradient_weights.size(); i++) {
        for (int j = 0; j < gradient_weights[i].size(); j++) {
            for (int k = 0; k < gradient_weights[i][j].size(); k++) {
                gradient_weights[i][j][k] = 0;
            }
            gradient_biases[i][j] = 0;
        }
    }
    
    // Note true result
    vector<double> activation = input;
    vector<vector<double>> activations = {};
    activations.push_back(input);
    
    vector<vector<double>> z_vectors = {};
    
    // Get dot product backwards to get proper weights and biases
    for (int i = 0; i < biases.size(); i++) {
        vector<double> z = dot_product_bias(weights[i],activation,i);
        z_vectors.push_back(z);
        activation = sigmoid_vector(z);
        activations.push_back(activation);
    }
    
    // Get costs
    vector<double> delta = {};
    vector<double> cost_vector = cost_derivative(activations[activations.size()-1], output);
    vector<double> sig_derivative_vector = sigmoid_derivative_vector(z_vectors[z_vectors.size()-1]);
    
    // For each cost, multiply by sigmoid derivative
    for (int i = 0; i < cost_vector.size(); i++) {
        delta.push_back(cost_vector[i]*sig_derivative_vector[i]);
    }
    
    // Find gradients of biases and weights
    gradient_biases[gradient_biases.size()-1] = delta;
    gradient_weights[gradient_weights.size()-1] = outer_product(delta,activations[activations.size()-2]);
    
    // For each layer, find gradient of weights and biases
    for (int i = 1; i < layers_num-1; i++) {
        vector<double> z = z_vectors[z_vectors.size()-1-i];
        vector<double> sd = sigmoid_derivative_vector(z);

        delta = dot_product(transpose(weights[weights.size()-i]),delta);
        
        gradient_biases[gradient_biases.size()-1-i] = delta;
        gradient_weights[gradient_weights.size()-1-i] = outer_product(delta,activations[activations.size()-i-2]);
        
    }
    
    pair<vector<vector<vector<double>>>,vector<vector<double>>> result = {gradient_weights,gradient_biases};

    return result;
}

// Calculate how far each network output is off the expected output
vector<double> Network::cost_derivative(vector<double> network_output, vector<double> expected_output) {
    for (int i = 0; i < network_output.size(); i++) {
        network_output[i] = network_output[i] - expected_output[i];
    }
    return network_output;
}

// Compute outer product for two vectors [A x 1] x [B x 1] = [A x B]
vector<vector<double>> Network::outer_product(vector<double> vector_1, vector<double> vector_2) {
    vector<vector<double>> result;
    
    // Multiply each element by every element of other vector
    for (int i = 0; i < vector_1.size(); i++) {
        vector<double> sub_result = {};
        for (int j = 0; j < vector_2.size(); j++) {
            sub_result.push_back(vector_1[i]*vector_2[j]);
        }
        result.push_back(sub_result);
    }
    return result;
}

// Transpose matrix
vector<vector<double>> Network::transpose(vector<vector<double>> v) {
    vector<vector<double>> result(v[0].size(),vector<double>(v.size()));
    
    // Swap position coordinates for each element
    for (int i = 0; i < v.size(); i++) {
        for (int j = 0; j < v[i].size(); j++) {
            result[j][i] = v[i][j];
        }
    }
    return result;
}

// Evaluate data through network
int Network::evaluate(vector<pair<vector<double>,vector<double>>> test_data) {
    vector<pair<double,double>> results;
    int correct = 0;

    // Feed data into network
    for (int i = 0; i < test_data.size(); i++) {
        vector<double> input = test_data[i].first;
        vector<double> expected_output = test_data[i].second;
        vector<double> experimental_output = feed_forward(input);
        
        // If prediction is same as expected, then add to correct counter
        if (argmax(experimental_output) == argmax(expected_output)) {
            correct++;
        }
    }
    return correct;
}

// Return max element of vector, for a 0-9 digit vector, will return prediction
int Network::argmax(vector<double> v) {
    return max_element(v.begin(),v.end())-v.begin();
}