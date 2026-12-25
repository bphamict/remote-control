import serial
import time
import csv

# arr1 = [
# ]

# arr2 = [
# ]

# for i, item in enumerate(arr1):
#     # Convert to hex string without '0x', pad for even hex length
#     hex_str = hex(item)[2:]
#     hex_str2 = hex(arr2[i])[2:]
#     if len(hex_str) % 2 == 1:
#         hex_str = '0' + hex_str
#     # Convert each byte to decimal
#     byte_vals = [int(hex_str[i:i+2], 16) for i in range(0, len(hex_str), 2)]
#     byte_vals2 = [int(hex_str2[i:i+2], 16) for i in range(0, len(hex_str2), 2)]
#     print(f"{str(byte_vals):<32} {str(byte_vals2):<32}")

# print("\n")

ser = serial.Serial('/dev/tty.usbserial-0001', 115200, timeout=0)
buffer = ""
data_array = []
current_item = []
last_data_time = time.time()
time_limit = 10
file_name = 'data.csv'

def pad_hex_string(frame_hex, target_bytes):
    hex_str = frame_hex[2:] if frame_hex.startswith('0x') else frame_hex
    target_len = target_bytes * 2
    if len(hex_str) < target_len:
        hex_str = hex_str.zfill(target_len)
    return '0x' + hex_str

while True:
    data = ser.read(1024)
    if data:
        last_data_time = time.time()
        text = data.decode('utf-8', errors='ignore')
        buffer += text
        while '\n' in buffer:
            line, buffer = buffer.split('\n', 1)
            line = line.strip()
            if line:
                print("line:", line)
                if line.startswith('FRAME1:'):
                    current_item.append(pad_hex_string(line.split(': ')[-1], 7))
                elif line.startswith('FRAME2:'):
                    current_item.append(pad_hex_string(line.split(': ')[-1], 5))
                elif line.startswith('Power:'):
                    current_item.append(line.split(': ')[-1])
                elif line.startswith('Mode:'):
                    current_item.append(line.split(': ')[-1])
                elif line.startswith('Special Mode:'):
                    current_item.append(line.split(': ')[-1])
                elif line.startswith('Temp:'):
                    current_item.append(line.split(': ')[-1])
                elif line.startswith('Fan:'):
                    current_item.append(line.split(': ')[-1])
                elif line.startswith('Swing:'):
                    current_item.append(line.split(': ')[-1])
                elif line.startswith('Checksum:'):
                    data_array.append(current_item)
                    current_item = []
    if time.time() - last_data_time > time_limit:
        print(f"No data received for {time_limit} seconds, exiting loop...")
        break
    time.sleep(0.01)

print(data_array)
print(f"\n{'No.':<5} {'FRAME1':<20} {'FRAME2':<20} {'Power':<10} {'Mode':<10} {'Special Mode':<15} {'Temp':<10} {'Fan':<10} {'Swing':<10}")
print("-"*120)

for i, pair in enumerate(data_array, 1):
    print(f"{i:<5} {pair[0]:<20} {pair[1]:<20} {pair[2]:<10} {pair[3]:<10} {pair[4]:<15} {pair[5]:<10} {pair[6]:<10} {pair[7]:<10}")

with open(file_name, mode='w', newline='') as file:
    writer = csv.writer(file)
    writer.writerow(['FRAME1', 'FRAME2', 'Power', 'Mode', 'Special Mode', 'Temp', 'Fan', 'Swing'])
    for row in data_array:
        writer.writerow(row)

print(f"Saved {len(data_array)} rows to {file_name}")


def main():
    print("Hello from ir-decoder!")


if __name__ == "__main__":
    main()
