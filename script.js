// ==========================================
// CRYPTOLAB - PLAYFAIR CIPHER
// Complete Updated JavaScript
// ==========================================


// ==========================================
// 1. TOAST NOTIFICATION
// ==========================================

function showToast(message, type = "success") {

    const oldToast = document.querySelector(".custom-toast");

    if (oldToast) {
        oldToast.remove();
    }

    const toast = document.createElement("div");

    toast.className = `custom-toast ${type}`;
    toast.textContent = message;

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add("show");
    });

    setTimeout(() => {

        toast.classList.remove("show");

        setTimeout(() => {
            toast.remove();
        }, 300);

    }, 3000);
}


// ==========================================
// 2. LOADING ANIMATION
// ==========================================

function showLoader() {

    const loader = document.getElementById("processingLoader");

    if (loader) {
        loader.classList.add("active");
    }

}


function hideLoader() {

    const loader = document.getElementById("processingLoader");

    if (loader) {
        loader.classList.remove("active");
    }

}


// ==========================================
// 3. CREATE PLAYFAIR MATRIX
// ==========================================

function createMatrix(key) {

    key = key.toUpperCase().replace(/[^A-Z]/g, "");

    key = key.replace(/J/g, "I");

    if (!key.length) {
        throw new Error("Please enter a valid secret key.");
    }

    const alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ";

    let uniqueLetters = "";

    // Add unique key letters

    for (let char of key) {

        if (!uniqueLetters.includes(char)) {
            uniqueLetters += char;
        }

    }

    // Add remaining alphabet letters

    for (let char of alphabet) {

        if (!uniqueLetters.includes(char)) {
            uniqueLetters += char;
        }

    }

    // Create 5x5 matrix

    const matrix = [];

    for (let i = 0; i < 5; i++) {

        matrix.push(
            uniqueLetters.slice(i * 5, i * 5 + 5).split("")
        );

    }

    return matrix;

}


// ==========================================
// 4. INTERACTIVE MATRIX DISPLAY
// ==========================================

function renderMatrix(matrix) {

    const display = document.getElementById("matrixDisplay");

    if (!display) return;

    display.innerHTML = "";

    matrix.forEach((row, rowIndex) => {

        row.forEach((letter, colIndex) => {

            const cell = document.createElement("div");

            cell.className = "cell";

            cell.textContent = letter;

            cell.title = `Row ${rowIndex + 1}, Column ${colIndex + 1}`;

            // Click event for each letter

            cell.addEventListener("click", function () {

                // Remove previous selection

                display.querySelectorAll(".cell").forEach(item => {

                    item.classList.remove("selected");

                });

                // Highlight selected letter

                cell.classList.add("selected");

                showToast(
                    `${letter} — Row ${rowIndex + 1}, Column ${colIndex + 1}`
                );

            });

            display.appendChild(cell);

        });

    });

}


// ==========================================
// 5. GENERATE MATRIX BUTTON
// ==========================================

function generateMatrix() {

    const key = document.getElementById("key").value.trim();

    if (!key) {

        showToast("Please enter a secret key first.", "error");

        return;

    }

    try {

        const matrix = createMatrix(key);

        renderMatrix(matrix);

        showToast("Interactive matrix generated successfully!");

    } catch (error) {

        showToast(error.message, "error");

    }

}


// ==========================================
// 6. PREPARE PLAINTEXT
// ==========================================

function prepareText(text) {

    let cleanText = text.toUpperCase().replace(/[^A-Z]/g, "");

    cleanText = cleanText.replace(/J/g, "I");

    const pairs = [];

    let i = 0;

    while (i < cleanText.length) {

        const first = cleanText[i];

        const second = cleanText[i + 1];

        if (!second || first === second) {

            const filler = first === "X" ? "Q" : "X";

            pairs.push(first + filler);

            i++;

        } else {

            pairs.push(first + second);

            i += 2;

        }

    }

    return pairs;

}


// ==========================================
// 7. FIND LETTER POSITION
// ==========================================

function findPosition(matrix, character) {

    if (character === "J") {
        character = "I";
    }

    for (let row = 0; row < 5; row++) {

        for (let col = 0; col < 5; col++) {

            if (matrix[row][col] === character) {

                return {
                    row: row,
                    col: col
                };

            }

        }

    }

    throw new Error(`Character ${character} not found in matrix.`);

}


// ==========================================
// 8. ENCRYPTION / DECRYPTION ENGINE
// ==========================================

function processCipher(text, decrypt = false) {

    const key = document.getElementById("key").value.trim();

    if (!key) {
        throw new Error("Please enter your secret key.");
    }

    const matrix = createMatrix(key);

    let pairs = [];

    if (decrypt) {

        const cleanText = text.toUpperCase().replace(/[^A-Z]/g, "");

        if (!cleanText.length) {
            throw new Error("Please enter a valid ciphertext.");
        }

        if (cleanText.length % 2 !== 0) {
            throw new Error("Ciphertext must contain an even number of letters.");
        }

        const normalizedText = cleanText.replace(/J/g, "I");

        for (let i = 0; i < normalizedText.length; i += 2) {

            pairs.push(normalizedText.slice(i, i + 2));

        }

    } else {

        pairs = prepareText(text);

        if (!pairs.length) {
            throw new Error("Please enter a message containing letters.");
        }

    }


    // Position lookup

    const positions = {};

    matrix.forEach((row, rowIndex) => {

        row.forEach((letter, colIndex) => {

            positions[letter] = {
                row: rowIndex,
                col: colIndex
            };

        });

    });


    let result = "";

    const steps = [];


    // Process digraph pairs

    for (let pair of pairs) {

        const first = pair[0];

        const second = pair[1];

        const pos1 = positions[first];

        const pos2 = positions[second];

        if (!pos1 || !pos2) {
            throw new Error("Invalid character found.");
        }

        let newFirst;

        let newSecond;

        let explanation = "";


        // SAME ROW RULE

        if (pos1.row === pos2.row) {

            const direction = decrypt ? -1 : 1;

            const newCol1 = (pos1.col + direction + 5) % 5;

            const newCol2 = (pos2.col + direction + 5) % 5;

            newFirst = matrix[pos1.row][newCol1];

            newSecond = matrix[pos2.row][newCol2];

            explanation = decrypt
                ? "Same Row Rule: Shift left"
                : "Same Row Rule: Shift right";

        }


        // SAME COLUMN RULE

        else if (pos1.col === pos2.col) {

            const direction = decrypt ? -1 : 1;

            const newRow1 = (pos1.row + direction + 5) % 5;

            const newRow2 = (pos2.row + direction + 5) % 5;

            newFirst = matrix[newRow1][pos1.col];

            newSecond = matrix[newRow2][pos2.col];

            explanation = decrypt
                ? "Same Column Rule: Shift up"
                : "Same Column Rule: Shift down";

        }


        // RECTANGLE RULE

        else {

            newFirst = matrix[pos1.row][pos2.col];

            newSecond = matrix[pos2.row][pos1.col];

            explanation = "Rectangle Rule: Swap columns";

        }


        const convertedPair = newFirst + newSecond;

        result += convertedPair;


        // Processing steps

        steps.push(`

            <div class="step">

                <span class="pair">
                    Pair: ${pair}
                </span>

                <span class="rule">
                    ${explanation}
                </span>

                <span class="step-result">
                    Result: ${convertedPair}
                </span>

            </div>

        `);

    }


    return {
        result: result,
        steps: steps,
        matrix: matrix
    };

}


// ==========================================
// 9. ENCRYPT MESSAGE
// ==========================================

async function encryptText() {

    const key = document.getElementById("key").value.trim();

    const message = document.getElementById("message").value.trim();

    const resultBox = document.getElementById("result");

    const stepsBox = document.getElementById("stepDetails");


    if (!key) {

        showToast("Please enter a secret key.", "error");

        return;

    }

    if (!message) {

        showToast("Please enter a message to encrypt.", "error");

        return;

    }


    showLoader();

    try {

        await new Promise(resolve => setTimeout(resolve, 100));

        const output = processCipher(message, false);

        resultBox.textContent = output.result;

        stepsBox.innerHTML = output.steps.join("");

        renderMatrix(output.matrix);

        showToast("Message encrypted successfully!");

    } catch (error) {

        showToast(error.message, "error");

    } finally {

        hideLoader();

    }

}


// ==========================================
// 10. DECRYPT MESSAGE
// ==========================================

async function decryptText() {

    const key = document.getElementById("key").value.trim();

    const message = document.getElementById("message").value.trim();

    const resultBox = document.getElementById("result");

    const stepsBox = document.getElementById("stepDetails");


    if (!key) {

        showToast("Please enter a secret key.", "error");

        return;

    }

    if (!message) {

        showToast("Please enter ciphertext to decrypt.", "error");

        return;

    }


    showLoader();

    try {

        await new Promise(resolve => setTimeout(resolve, 100));

        const output = processCipher(message, true);

        resultBox.textContent = output.result;

        stepsBox.innerHTML = output.steps.join("");

        renderMatrix(output.matrix);

        showToast("Message decrypted successfully!");

    } catch (error) {

        showToast(error.message, "error");

    } finally {

        hideLoader();

    }

}


// ==========================================
// 11. CLEAR ALL FIELDS
// ==========================================

function clearFields() {

    document.getElementById("key").value = "";

    document.getElementById("message").value = "";

    document.getElementById("result").textContent =
        "Your encrypted or decrypted message will appear here.";

    document.getElementById("stepDetails").innerHTML =
        "Encryption steps will appear here.";

    document.getElementById("matrixDisplay").innerHTML = "";

    hideLoader();

    showToast("All fields cleared successfully!");

}


// ==========================================
// 12. BRUTE FORCE ATTACK
// ==========================================

function showBruteForce() {

    const result = document.getElementById("bruteResult");

    result.innerHTML = `

        <div class="attack-result">

            <h4>Brute Force Attack</h4>

            <p>
                A brute force attack attempts different possible
                keys until a meaningful plaintext is discovered.
            </p>

            <p>
                Playfair Cipher has a limited practical key space
                compared with modern encryption systems.
            </p>

            <p>
                <strong>Countermeasure:</strong>
                Use modern encryption algorithms with strong
                key management.
            </p>

        </div>

    `;

    showToast("Brute force information displayed.");

}


// ==========================================
// 13. FREQUENCY ANALYSIS
// ==========================================

function analyzeFrequency() {

    const input = document.getElementById("frequencyInput").value;

    const result = document.getElementById("frequencyResult");

    const cleanText = input.toUpperCase().replace(/[^A-Z]/g, "");


    if (cleanText.length < 2) {

        showToast("Please enter at least two letters.", "error");

        return;

    }

    if (cleanText.length % 2 !== 0) {

        showToast("Enter an even number of letters for digraph analysis.", "error");

        return;

    }


    const normalizedText = cleanText.replace(/J/g, "I");

    const frequency = {};


    // Count digraphs

    for (let i = 0; i < normalizedText.length; i += 2) {

        const pair = normalizedText.slice(i, i + 2);

        frequency[pair] = (frequency[pair] || 0) + 1;

    }


    // Sort by frequency

    const sortedPairs = Object.entries(frequency).sort(
        (a, b) => b[1] - a[1]
    );


    let tableHTML = `

        <div class="frequency-table">

            <h4>Digraph Frequency Results</h4>

            <table>

                <thead>

                    <tr>
                        <th>Letter Pair</th>
                        <th>Frequency</th>
                    </tr>

                </thead>

                <tbody>

    `;


    sortedPairs.forEach(([pair, count]) => {

        tableHTML += `

            <tr>
                <td>${pair}</td>
                <td>${count}</td>
            </tr>

        `;

    });


    tableHTML += `

                </tbody>

            </table>

            <p>
                Total Digraphs: ${normalizedText.length / 2}
            </p>

        </div>

    `;


    result.innerHTML = tableHTML;

    showToast("Frequency analysis completed!");

}


// ==========================================
// 14. KNOWN PLAINTEXT ATTACK
// ==========================================

function showKnownPlaintext() {

    const result = document.getElementById("knownResult");

    result.innerHTML = `

        <div class="attack-result">

            <h4>Known Plaintext Attack</h4>

            <p>
                In this type of cryptanalysis, an attacker
                has access to a plaintext message and its
                corresponding ciphertext.
            </p>

            <p>
                Comparing these pairs can reveal patterns
                and provide clues about the encryption key.
            </p>

            <p>
                <strong>Countermeasure:</strong>
                Avoid using classical ciphers for sensitive
                information. Use modern authenticated encryption.
            </p>

        </div>

    `;

    showToast("Known plaintext information displayed.");

}


// ==========================================
// 15. REAL-TIME INPUT VALIDATION
// ==========================================

const keyInput = document.getElementById("key");

const messageInput = document.getElementById("message");


keyInput.addEventListener("input", function () {

    if (this.value.trim()) {

        this.classList.remove("invalid");

    }

});


messageInput.addEventListener("input", function () {

    if (this.value.trim()) {

        this.classList.remove("invalid");

    }

});
// ==========================================
// 16. COPY RESULT
// ==========================================

function copyResult() {

    const resultBox = document.getElementById("result");
    const result = resultBox.innerText.trim();

    const placeholder =
        "Your encrypted or decrypted message will appear here.";

    if (!result || result === placeholder) {
        showToast("No generated result available!", "error");
        return;
    }

    // Modern clipboard API
    if (navigator.clipboard && window.isSecureContext) {

        navigator.clipboard.writeText(result)
            .then(() => {
                showToast("Result copied successfully!", "success");
            })
            .catch(() => {
                showToast("Unable to copy result!", "error");
            });

    } else {

        // Fallback for unsupported clipboard API
        const textarea = document.createElement("textarea");

        textarea.value = result;
        document.body.appendChild(textarea);

        textarea.select();

        try {
            document.execCommand("copy");
            showToast("Result copied successfully!", "success");
        } catch (error) {
            showToast("Unable to copy result!", "error");
        }

        textarea.remove();
    }

}


// ==========================================
// 17. DOWNLOAD RESULT
// ==========================================

function downloadResult() {

    const resultBox = document.getElementById("result");
    const result = resultBox.innerText.trim();

    const placeholder =
        "Your encrypted or decrypted message will appear here.";

    if (!result || result === placeholder) {
        showToast("No generated result available!", "error");
        return;
    }

    const blob = new Blob(
        [result],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "CRYPTOLAB-Result.txt";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    showToast("Result downloaded successfully!", "success");

}


// ==========================================
// END OF PROJECT
// ==========================================




// ==========================================
// 16. END OF PROJECT
// ==========================================