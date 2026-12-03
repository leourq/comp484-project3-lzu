const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
let originText = document.querySelector("#origin-text p").innerHTML;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const wpmDisplay = document.querySelector("#wpm");
const errorDisplay = document.querySelector("#errors");
const highScores = document.querySelector("#high-scores");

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
const paragraphs = [
    "Pikachu, the electric mouse Pokemon, is known for its ability to generate electricity. It can store electricity in its cheeks and release it in powerful electric attacks.",
    "Charizard, the last evolution of Charmander, is a fire and flying type Pokemon. It can breathe intense flames and has the ability to fly at high speeds.",
    "Lucario can sense the aura of living things around it. This ability allows it to understand the emotions and movements of its opponents.",
    "Mewtwo, the legendary Pokemon, was created through genetic manipulation. It possesses incredible psychic powers and is known for its intelligence and strength.",
    "Magikarp is often considered one of the weakest Pokemon in battle. With enough training and patience, it evolves into the powerful Gyarados."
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
    let totalSeconds = timer / 100;

    if (totalSeconds > 0) {
        let wpm = (totalCharacters / 5) / (totalSeconds / 60);
        wpmDisplay.textContent = Math.round(wpm);
    } else {
        wpmDisplay.textContent = 0;
    }
}

// Run a standard minute/second/hundredths timer:
function runTimer() {
    timer = Math.floor((Date.now() - startTime) / 10);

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

// choose a different paragraph for the test
function randomParagraph() {
    let randomIndex = Math.floor(Math.random() * paragraphs.length);

    while (paragraphs[randomIndex] === originText) {
        randomIndex = Math.floor(Math.random() * paragraphs.length);
    }

    originText = paragraphs[randomIndex];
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

// show a paragraph when the page loads
randomParagraph();

// show any previously saved scores
displayScores();