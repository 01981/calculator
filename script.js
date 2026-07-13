let display = document.getElementById("display");

function append(val) {
    display.value += val;
}

function clearAll() {
    display.value = "";
}

function deleteLast() {
    display.value = display.value.slice(0, -1);
}

function calculate() {
    try {
        display.value = eval(display.value);
    } catch {
        display.value = "Error";
    }
}
function playSound() {
    let audio = new Audio("click.mp3");
    audio.play();
}

function append(val) {
    playSound();
    display.value += val;
}
function vibrate() {
    if (navigator.vibrate) {
        navigator.vibrate(50);
    }
}  
function append(val) {
    vibrate();
    display.value += val;
}  