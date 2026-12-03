const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
let originText = document.querySelector("#origin-text p").innerHTML;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const wpmDisplay = document.querySelector("#wpm");
const errorDisplay = document.querySelector("#errors");
const highScores = document.querySelector("#high-scores");
const suddenDeath = document.querySelector("#sudden-death");
const difficulty = document.querySelector("#difficulty");

// variables for the timer
let timer = 0;
let interval;
let timerRunning = false;
let startTime = 0;

// keep track of typing mistakes
let errors = 0;

// get the saved scores or start with an empty array
let scores = JSON.parse(localStorage.getItem("typingScores")) || [];

// different paragraphs for the typing test
// present: paragraphs for easy difficulty
const easyParagraphs = [
    "Pikachu is an electric Pokemon.",
    "Charizard can fly and breathe fire.",
    "Lucario can sense the aura of others.",
    "Mewtwo has powerful psychic abilities.",
    "Magikarp evolves into Gyarados."
];
const paragraphs = [
    "Pikachu, the electric mouse Pokemon, is known for its ability to generate electricity. It can store electricity in its cheeks and release it in powerful electric attacks.",
    "Charizard, the last evolution of Charmander, is a fire and flying type Pokemon. It can breathe intense flames and has the ability to fly at high speeds.",
    "Lucario can sense the aura of living things around it. This ability allows it to understand the emotions and movements of its opponents.",
    "Mewtwo, the legendary Pokemon, was created through genetic manipulation. It possesses incredible psychic powers and is known for its intelligence and strength.",
    "Magikarp is often considered one of the weakest Pokemon in battle. With enough training and patience, it evolves into the powerful Gyarados."
];
// present: paragraphs for hard difficulty
const hardParagraphs = [
    "Pikachu generates electricity through specialized organs in its cheeks, allowing it to release powerful electrical attacks against opponents.",
    "Charizard is a powerful Fire and Flying type Pokemon that travels across different regions searching for challenging opponents.",
    "Lucario possesses the extraordinary ability to detect aura, allowing it to understand the emotions and movements of nearby creatures.",
    "Mewtwo was created through advanced genetic experiments, resulting in extraordinary intelligence and devastating psychic abilities.",
    "Although Magikarp is considered extremely weak, its transformation into Gyarados demonstrates the incredible potential of Pokemon evolution."
];

// Add leading zero to numbers 9 or below (purely for aesthetics):
function leadingZero(time) {
    if (time <= 9) {
        time = "0" + time;
    }
    return time;
}

// calculate the words per minute
function calculateWPM() {
    let totalCharacters = testArea.value.length;
    let totalSeconds = (Date.now() - startTime) / 1000;

    if (totalSeconds > 0) {
        let wpm = (totalCharacters / 5) / (totalSeconds / 60);
        wpmDisplay.textContent = Math.round(wpm);
    } else {
        wpmDisplay.textContent = 0;
    }
}

// Run a standard minute/second/hundredths timer:
function runTimer() {

    // PRESENT DIFFICULTY: change the timer speed based on difficulty
    
    let timerSpeed = 1;

    if (difficulty.value === "medium") {
        timerSpeed = 1.5;
    } else if (difficulty.value === "hard") {
        timerSpeed = 2;
    }

    timer = Math.floor(((Date.now() - startTime) / 10) * timerSpeed);

    let minutes = Math.floor(timer / 6000);
    let seconds = Math.floor(timer / 100) % 60;
    let hundredths = timer % 100;

    theTimer.innerHTML = leadingZero(minutes) + ":" +
        leadingZero(seconds) + ":" + leadingZero(hundredths);

    calculateWPM();
}

// count new typing mistakes
function countErrors(event) {
    if (event.data !== null && event.data !== undefined) {
        let startPosition = testArea.selectionStart - event.data.length;

        for (let i = 0; i < event.data.length; i++) {
            if (event.data[i] !== originText[startPosition + i]) {
                errors++;
            }
        }
    }

    errorDisplay.textContent = errors;

    // PRESENT SUDDEN DEATH: reset the test if sudden death mode is enabled
    if (suddenDeath.checked && errors > 3) {
        clearInterval(interval);
        alert("Game over! You made more than 3 mistakes.");
        reset();
    }  
}



// Match the text entered with the provided text on the page:
function spellCheck() {
    let textEntered = testArea.value;
    let originTextMatch = originText.substring(0, textEntered.length);

    if (textEntered === originText) {
        clearInterval(interval);
        runTimer();

        testWrapper.style.borderColor = "green";
        testArea.readOnly = true;

        saveScore();
    } else if (textEntered === "") {
        testWrapper.style.borderColor = "grey";
    } else if (textEntered === originTextMatch) {
        testWrapper.style.borderColor = "blue";
    } else {
        testWrapper.style.borderColor = "#E95D0F";
    }
}

// Start the timer:
function start() {
    if (testArea.value.length > 0 && !timerRunning) {
        timerRunning = true;
        startTime = Date.now();
        interval = setInterval(runTimer, 10);
    }
}

// display the three fastest scores
function displayScores() {
    highScores.innerHTML = "";

    for (let i = 0; i < 3; i++) {
        let scoreItem = document.createElement("li");

        if (scores[i] !== undefined) {
            let minutes = Math.floor(scores[i] / 6000);
            let seconds = Math.floor(scores[i] / 100) % 60;
            let hundredths = scores[i] % 100;

            scoreItem.textContent = leadingZero(minutes) + ":" +
                leadingZero(seconds) + ":" + leadingZero(hundredths);
        } else {
            scoreItem.textContent = "No score yet";
        }

        highScores.appendChild(scoreItem);
    }
}

// save the score and keep the three fastest times
function saveScore() {
    scores.push(timer);

    scores.sort(function(a, b) {
        return a - b;
    });

    scores = scores.slice(0, 3);

    localStorage.setItem("typingScores", JSON.stringify(scores));

    displayScores();
}

/// choose a different paragraph based on difficulty
function randomParagraph() {
    let selectedParagraphs = paragraphs;

    // present: select the array based on difficulty
    if (difficulty.value === "easy") {
        selectedParagraphs = easyParagraphs;
    } else if (difficulty.value === "hard") {
        selectedParagraphs = hardParagraphs;
    }

    let randomIndex = Math.floor(Math.random() * selectedParagraphs.length);

    while (selectedParagraphs[randomIndex] === originText) {
        randomIndex = Math.floor(Math.random() * selectedParagraphs.length);
    }

    originText = selectedParagraphs[randomIndex];
    document.querySelector("#origin-text p").textContent = originText;
}

// Reset everything:
function reset() {
    clearInterval(interval);
    interval = null;
    timer = 0;
    timerRunning = false;
    startTime = 0;

    testArea.value = "";
    testArea.readOnly = false;
    theTimer.innerHTML = "00:00:00";
    testWrapper.style.borderColor = "grey";

    // reset the typing stats
    errors = 0;
    wpmDisplay.textContent = 0;
    errorDisplay.textContent = 0;

    randomParagraph();
}

// Event listeners for keyboard input and the reset button:
testArea.addEventListener("input", start);
testArea.addEventListener("input", countErrors);
testArea.addEventListener("input", spellCheck);
resetButton.addEventListener("click", reset);
// prevent pasting during the typing test
testArea.addEventListener("paste", function(event) {
    event.preventDefault();
});
// present: reset the test when difficulty changes
difficulty.addEventListener("change", reset);

// show a paragraph when the page loads
randomParagraph();

// show any previously saved scores
displayScores();