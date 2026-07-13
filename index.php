<!DOCTYPE html>
<html>
<head>
    <title>iPhone Calculator</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>

<div class="phone">

    <input type="text" id="display" disabled>

    <div class="buttons">

        <button class="gray" onclick="clearAll()">AC</button>
        <button class="gray" onclick="deleteLast()">DEL</button>
        <button class="gray" onclick="append('%')">%</button>
        <button class="orange" onclick="append('/')">÷</button>

        <button onclick="append('7')">7</button>
        <button onclick="append('8')">8</button>
        <button onclick="append('9')">9</button>
        <button class="orange" onclick="append('*')">×</button>

        <button onclick="append('4')">4</button>
        <button onclick="append('5')">5</button>
        <button onclick="append('6')">6</button>
        <button class="orange" onclick="append('-')">−</button>

        <button onclick="append('1')">1</button>
        <button onclick="append('2')">2</button>
        <button onclick="append('3')">3</button>
        <button class="orange" onclick="append('+')">+</button>

        <button class="zero" onclick="append('0')">0</button>
        <button onclick="append('.')">.</button>
        <button class="orange" onclick="calculate()">=</button>

    </div>

</div>

<script src="script.js"></script>
</body>
</html>