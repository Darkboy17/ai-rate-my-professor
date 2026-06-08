import numpy as np
import sounddevice as sd


# Sampling rate
fs = 44100  

def karplus_strong(frequency, duration=2.0):
    """ Simulate a piano string using Karplus-Strong algorithm """
    N = int(fs / frequency)  # Buffer size based on frequency
    buffer = np.random.uniform(-1, 1, N)  # Initial excitation (random noise)
    output = []

    alpha = 0.99  # Damping factor for decay

    for _ in range(int(fs * duration)):
        avg = 0.5 * (buffer[0] + buffer[1])  # Average of first two samples
        buffer = np.append(buffer[1:], alpha * avg)  # Shift buffer & apply damping
        output.append(buffer[0])  # Store sample

    return np.array(output)

def hammer_strike(N, velocity=0):
    """ Simulates a piano hammer striking the string """
    attack_time = int(N * 0.08)  # Fast hammer impulse
    hammer = np.zeros(N)
    hammer[:attack_time] = np.hanning(attack_time) * velocity  # Smooth impulse
    return hammer

def piano_string(frequency, duration=3.0, velocity=0.2):
    """ Simulates a piano string with a hammer strike """
    N = int(fs / frequency)  
    buffer = hammer_strike(N, 0.1)  
    output = []

    alpha = 0.5  # Adjust damping to simulate sustain

    for _ in range(int(fs * duration)):
        avg = 0.5 * (buffer[0] + buffer[1])  
        buffer = np.append(buffer[1:], alpha * avg)  
        output.append(buffer[0])  

    return np.array(output)

# Generate a realistic C4 note
note = piano_string(30.63, velocity=0.9)
sd.play(note, samplerate=fs, blocking=True)  # Play note

