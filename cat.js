const fs = require("fs");

// Step 1: Read JSON file
const data = JSON.parse(fs.readFileSync("input.json", "utf8"));

// Step 2: Get k
const k = data.keys.k;

// Step 3: Extract first k (x, y) pairs
const points = [];
for (const key in data) {
    if (key === "keys") continue;
    if (points.length >= k) break;

    const x = BigInt(key);
    const base = parseInt(data[key].base);
    const valueStr = data[key].value;

    // Use custom base-to-BigInt conversion
    const y = convertToBigInt(valueStr, base);

    points.push({ x, y });
}

// Convert any base (up to 36) value string to BigInt
function convertToBigInt(valueStr, base) {
    const digits = valueStr.toLowerCase();
    const charset = '0123456789abcdefghijklmnopqrstuvwxyz';
    let result = BigInt(0);
    const bigBase = BigInt(base);

    for (let i = 0; i < digits.length; i++) {
        const digit = charset.indexOf(digits[i]);
        if (digit === -1 || digit >= base) {
            throw new Error(`Invalid digit '${digits[i]}' for base ${base}`);
        }
        result = result * bigBase + BigInt(digit);
    }

    return result;
}

// Step 4: Lagrange Interpolation to find secret (P(0)) using BigInt
function lagrangeInterpolationAtZero(points) {
    let secret = BigInt(0);

    for (let i = 0; i < points.length; i++) {
        let xi = points[i].x;
        let yi = points[i].y;

        let numerator = BigInt(1);
        let denominator = BigInt(1);

        for (let j = 0; j < points.length; j++) {
            if (i !== j) {
                let xj = points[j].x;
                numerator *= -xj;
                denominator *= (xi - xj);
            }
        }

        // Multiply yi * (numerator / denominator)
        // assuming denominator divides evenly (true for integer interpolation)
        const li = numerator / denominator;
        secret += yi * li;
    }

    return secret;
}

const secret = lagrangeInterpolationAtZero(points);
console.log("Secret (c) is:", secret.toString());
