
// ==========================================
// 1. GENERAL HELPER FUNCTIONS
// ==========================================

function normalizeAngle(angle) {
    return ((angle % 180) + 180) % 180;
}

function directionText(angle, radius) {
    if (radius < 1e-10) {
        return "Indeterminate (equal principal values)";
    }
    return normalizeAngle(angle).toFixed(3) + "°";
}


// ==========================================
// 2. STRESS TRANSFORMATION CALCULATIONS
// ==========================================

function calculateStress() {

    
const sxInput = document.getElementById("sx").value.trim();
const syInput = document.getElementById("sy").value.trim();
const txyInput = document.getElementById("txy").value.trim();
const angleInput = document.getElementById("angle").value.trim();

// Check for empty fields.
if ([sxInput, syInput, txyInput, angleInput].some(value => value === "")) {
    document.getElementById("stressResults").innerHTML =
        "<p style='color:red;'>Please fill in all stress input fields.</p>";
    return;
}

// Convert inputs into numbers.
const sx = Number(sxInput);
const sy = Number(syInput);
const txy = Number(txyInput);
const angle = Number(angleInput);

// Check that all inputs are valid numbers.
if (![sx, sy, txy, angle].every(Number.isFinite)) {
    document.getElementById("stressResults").innerHTML =
        "<p style='color:red;'>Please enter valid numerical values.</p>";
    return;
}


    const theta = angle * Math.PI / 180;

    const average = (sx + sy) / 2;

    const radius = Math.sqrt(
        Math.pow((sx - sy) / 2, 2) + txy * txy
    );

    const s1 = average + radius;
    const s2 = average - radius;

    const principalAngle =
        0.5 * Math.atan2(2 * txy, sx - sy) * 180 / Math.PI;

    const secondPrincipalAngle = principalAngle + 90;

    const normalStress = average
        + ((sx - sy) / 2) * Math.cos(2 * theta)
        + txy * Math.sin(2 * theta);

    const shearStress = -((sx - sy) / 2) * Math.sin(2 * theta)
        + txy * Math.cos(2 * theta);

    const perpendicularNormal = average
        - ((sx - sy) / 2) * Math.cos(2 * theta)
        - txy * Math.sin(2 * theta);

    document.getElementById("stressResults").innerHTML = `
        <h3>Stress Results</h3>

        <p>Average stress: ${average.toFixed(3)} MPa</p>
        <p>Mohr's circle radius: ${radius.toFixed(3)} MPa</p>

        <h3>Principal Stresses</h3>
        <p>Maximum principal stress (σ1): ${s1.toFixed(3)} MPa</p>
        <p>Minimum principal stress (σ2): ${s2.toFixed(3)} MPa</p>

        <h3>Principal Directions</h3>
        <p>σ1 direction: ${directionText(principalAngle, radius)}</p>
        <p>σ2 direction: ${directionText(secondPrincipalAngle, radius)}</p>
        <p>Directions are measured counterclockwise from the positive x-axis.</p>

        <h3>Selected Plane</h3>
        <p>Selected angle: ${angle.toFixed(3)}°</p>
        <p>Normal stress (σn): ${normalStress.toFixed(3)} MPa</p>
        <p>Shear stress (τnt): ${shearStress.toFixed(3)} MPa</p>
        <p>Perpendicular normal stress: ${perpendicularNormal.toFixed(3)} MPa</p>

        <h3>Maximum Shear Stress</h3>
        <p>Maximum in-plane shear: ${radius.toFixed(3)} MPa</p>
    `;

    // Update both diagrams whenever stress inputs change.
    drawMohrCircle(sx, sy, txy, normalStress, shearStress, radius);
    drawStressElement(
        sx, sy, txy, theta,
        normalStress, perpendicularNormal, shearStress
    );
}


// ==========================================
// 3. MOHR'S CIRCLE DRAWING
// ==========================================

function drawMohrCircle(sx, sy, txy, sigmaN, tauNT, radius) {

    const canvas = document.getElementById("mohrCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    const average = (sx + sy) / 2;

    const s1 = average + radius;
    const s2 = average - radius;

    // Include all important points in the graph limits.
    let minX = Math.min(0, s1, s2, sx, sy, sigmaN);
    let maxX = Math.max(0, s1, s2, sx, sy, sigmaN);

    let minY = Math.min(0, -radius, -txy, tauNT);
    let maxY = Math.max(0, radius, txy, tauNT);

    const padX = Math.max(1, (maxX - minX) * 0.12);
    const padY = Math.max(1, (maxY - minY) * 0.12);

    minX -= padX;
    maxX += padX;
    minY -= padY;
    maxY += padY;

    const left = 55;
    const right = 475;
    const top = 30;
    const bottom = 285;

    const plotW = right - left;
    const plotH = bottom - top;

    // Equal scale on both axes keeps the circle circular.
    const scale = Math.min(
        plotW / (maxX - minX),
        plotH / (maxY - minY)
    );

    const offsetX = left + (plotW - (maxX - minX) * scale) / 2;
    const offsetY = top + (plotH - (maxY - minY) * scale) / 2;

    function X(value) {
        return offsetX + (value - minX) * scale;
    }

    function Y(value) {
        return offsetY + (maxY - value) * scale;
    }

    // Draw coordinate axes.
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.5;

    if (minX <= 0 && maxX >= 0) {
        ctx.beginPath();
        ctx.moveTo(X(0), top);
        ctx.lineTo(X(0), bottom);
        ctx.stroke();
    }

    if (minY <= 0 && maxY >= 0) {
        ctx.beginPath();
        ctx.moveTo(left, Y(0));
        ctx.lineTo(right, Y(0));
        ctx.stroke();
    }

    // Draw Mohr's circle.
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(X(average), Y(0), radius * scale, 0, 2 * Math.PI);
    ctx.stroke();

    // Draw the diameter joining the original stress points.
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(X(sx), Y(txy));
    ctx.lineTo(X(sy), Y(-txy));
    ctx.stroke();

    // Draw a point and its label.
    function point(x, y, color, label, dx = 7, dy = -7) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(X(x), Y(y), 5, 0, 2 * Math.PI);
        ctx.fill();

        ctx.fillStyle = "#172033";
        ctx.font = "bold 12px Arial";
        ctx.fillText(label, X(x) + dx, Y(y) + dy);
    }

    // Check whether two plotted points overlap.
function pointsOverlap(x1, y1, x2, y2) {
    return Math.hypot(
        X(x1) - X(x2),
        Y(y1) - Y(y2)
    ) < 14;
}

// Original stress points.
if (!pointsOverlap(sx, txy, s1, 0) &&
    !pointsOverlap(sx, txy, s2, 0)) {
    point(sx, txy, "#16a34a", "A", -15, -12);
}

if (!pointsOverlap(sy, -txy, s1, 0) &&
    !pointsOverlap(sy, -txy, s2, 0)) {
    point(sy, -txy, "#16a34a", "B", -15, 18);
}

// Principal stress points.
point(s1, 0, "#dc2626", "σ1", 8, -12);
point(s2, 0, "#dc2626", "σ2", 8, -12);

    // Selected plane point.
    point(sigmaN, tauNT, "#9333ea", "P", 8, 14);

    // Circle centre.
    point(average, 0, "#111827", "C", 5, 15);

    // Maximum shear points.
    point(average, radius, "#ea580c", "τmax", 5, -8);
    point(average, -radius, "#ea580c", "-τmax", 5, 15);

    // Axis labels.
    ctx.fillStyle = "#172033";
    ctx.font = "13px Arial";
    ctx.fillText("τ (MPa)", 8, 20);
    ctx.fillText("σ (MPa)", 425, 320);

    ctx.font = "11px Arial";
    ctx.fillText("Positive shear is plotted upward.", 145, 340);
}


// ==========================================
// 4. ROTATED STRESS ELEMENT DRAWING
// ==========================================

function drawStressElement(
    sx, sy, txy, theta,
    sigmaN, sigmaT, tauNT
) {

    const canvas = document.getElementById("stressElementCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const maxStress = Math.max(
        Math.abs(sx), Math.abs(sy), Math.abs(txy),
        Math.abs(sigmaN), Math.abs(sigmaT), Math.abs(tauNT), 1
    );

    // Convert a mathematical point to a canvas point.
    function screenPoint(cx, cy, scale, p) {
        return {
            x: cx + p.x * scale,
            y: cy - p.y * scale
        };
    }

    // Draw an arrow in a mathematical direction.
    function arrow(cx, cy, scale, start, direction, value, color) {

        if (Math.abs(value) < 1e-10) return;

        const length = 15 + 25 * Math.abs(value) / maxStress;
        const sign = Math.sign(value);

        const p1 = screenPoint(cx, cy, scale, start);

        const end = {
            x: start.x + sign * direction.x * length / scale,
            y: start.y + sign * direction.y * length / scale
        };

        const p2 = screenPoint(cx, cy, scale, end);

        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 2.5;

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
        const head = 7;

        ctx.beginPath();
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(
            p2.x - head * Math.cos(angle - Math.PI / 6),
            p2.y - head * Math.sin(angle - Math.PI / 6)
        );
        ctx.lineTo(
            p2.x - head * Math.cos(angle + Math.PI / 6),
            p2.y - head * Math.sin(angle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.fill();
    }

    function drawElement(cx, cy, angle, normal1, normal2, shear, title, details) {

        const half = 48;
        const scale = 1;

        const n = {
            x: Math.cos(angle),
            y: Math.sin(angle)
        };

        const t = {
            x: -Math.sin(angle),
            y: Math.cos(angle)
        };

        function add(a, b) {
            return { x: a.x + b.x, y: a.y + b.y };
        }

        function multiply(v, factor) {
            return { x: v.x * factor, y: v.y * factor };
        }

        const corners = [
            add(multiply(n, -half), multiply(t, -half)),
            add(multiply(n, half), multiply(t, -half)),
            add(multiply(n, half), multiply(t, half)),
            add(multiply(n, -half), multiply(t, half))
        ];

        // Draw the element boundary.
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2;
        ctx.beginPath();

        corners.forEach((p, i) => {
            const q = screenPoint(cx, cy, scale, p);

            if (i === 0) ctx.moveTo(q.x, q.y);
            else ctx.lineTo(q.x, q.y);
        });

        ctx.closePath();
        ctx.stroke();

        // Draw local coordinate axes.
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "#94a3b8";

        const axisN1 = screenPoint(cx, cy, scale, multiply(n, -75));
        const axisN2 = screenPoint(cx, cy, scale, multiply(n, 75));

        const axisT1 = screenPoint(cx, cy, scale, multiply(t, -75));
        const axisT2 = screenPoint(cx, cy, scale, multiply(t, 75));

        ctx.beginPath();
        ctx.moveTo(axisN1.x, axisN1.y);
        ctx.lineTo(axisN2.x, axisN2.y);
        ctx.moveTo(axisT1.x, axisT1.y);
        ctx.lineTo(axisT2.x, axisT2.y);
        ctx.stroke();

        ctx.setLineDash([]);

        // Face midpoints.
        const plusN = multiply(n, half);
        const minusN = multiply(n, -half);
        const plusT = multiply(t, half);
        const minusT = multiply(t, -half);

        // Normal stress arrows (red).
        arrow(cx, cy, scale, plusN, n, normal1, "#dc2626");
        arrow(cx, cy, scale, minusN, multiply(n, -1), normal1, "#dc2626");
        arrow(cx, cy, scale, plusT, t, normal2, "#dc2626");
        arrow(cx, cy, scale, minusT, multiply(t, -1), normal2, "#dc2626");

        // Shear stress arrows (blue).
        arrow(cx, cy, scale, plusN, t, shear, "#2563eb");
        arrow(cx, cy, scale, minusN, multiply(t, -1), shear, "#2563eb");
        arrow(cx, cy, scale, plusT, n, shear, "#2563eb");
        arrow(cx, cy, scale, minusT, multiply(n, -1), shear, "#2563eb");

        // Element title and values.
        ctx.fillStyle = "#172033";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";
        ctx.fillText(title, cx, 20);

        ctx.font = "11px Arial";
        ctx.fillText(details, cx, 260);

        ctx.textAlign = "left";
    }

    drawElement(
        125, 145, 0,
        sx, sy, txy,
        "Original x-y Element",
        `σx ${sx.toFixed(1)} | σy ${sy.toFixed(1)} | τxy ${txy.toFixed(1)} MPa`
    );

    drawElement(
        375, 145, theta,
        sigmaN, sigmaT, tauNT,
        "Rotated Element",
        `σn ${sigmaN.toFixed(1)} | σt ${sigmaT.toFixed(1)} | τnt ${tauNT.toFixed(1)} MPa`
    );

    ctx.font = "12px Arial";
    ctx.fillStyle = "#dc2626";
    ctx.fillText("Red: Normal stress", 65, 305);

    ctx.fillStyle = "#2563eb";
    ctx.fillText("Blue: Shear stress", 285, 305);

    ctx.fillStyle = "#64748b";
    ctx.fillText("Arrows indicate stress direction; lengths are illustrative.", 85, 330);
}


// ==========================================
// 5. STRAIN ROSETTE CALCULATIONS
// ==========================================

function calculateRosette() {

    const type = document.getElementById("rosette").value;

    const eaInput = document.getElementById("ea").value.trim();
const ebInput = document.getElementById("eb").value.trim();
const ecInput = document.getElementById("ec").value.trim();
const youngInput = document.getElementById("young").value.trim();
const poissonInput = document.getElementById("poisson").value.trim();

// Check for empty fields.
if ([eaInput, ebInput, ecInput, youngInput, poissonInput]
    .some(value => value === "")) {

    document.getElementById("rosetteResults").innerHTML =
        "<p style='color:red;'>Please fill in all strain rosette fields.</p>";
    return;
}

// Convert inputs into numbers.
const ea = Number(eaInput);
const eb = Number(ebInput);
const ec = Number(ecInput);
const E = Number(youngInput) * 1000;
const nu = Number(poissonInput);

// Create a list to store validation errors.
let validationErrors = [];

// Check numerical inputs.
if (![ea, eb, ec, E, nu].every(Number.isFinite)) {
    validationErrors.push("Please enter valid numerical values in all fields.");
}

// Check Young's modulus.
if (Number.isFinite(E) && E <= 0) {
    validationErrors.push("Young's modulus must be greater than zero.");
}

// Check Poisson's ratio.
if (Number.isFinite(nu) && (nu <= -1 || nu >= 0.5)) {
    validationErrors.push("Poisson's ratio must be between -1 and 0.5.");
}

// Display all errors together.
if (validationErrors.length > 0) {
    document.getElementById("rosetteResults").innerHTML =
        validationErrors.map(error => `<p style="color:red;">${error}</p>`).join("");
    return;
}
    if (type === "rectangular") {

        ex = ea;
        ey = ec;
        gamma = 2 * eb - ea - ec;

    } else {

        ex = ea;
        ey = (2 / 3) * (eb + ec - ea / 2);
        gamma = (2 / Math.sqrt(3)) * (eb - ec);
    }

    const average = (ex + ey) / 2;

    const radius = Math.sqrt(
        Math.pow((ex - ey) / 2, 2) +
        Math.pow(gamma / 2, 2)
    );

    const e1 = average + radius;
    const e2 = average - radius;

    const principalAngle =
        0.5 * Math.atan2(gamma, ex - ey) * 180 / Math.PI;

    const secondPrincipalAngle = principalAngle + 90;

    // Convert microstrain into dimensionless strain.
    const exActual = ex * 1e-6;
    const eyActual = ey * 1e-6;
    const gammaActual = gamma * 1e-6;

    // Convert strain into plane stresses.
    const sx = E / (1 - nu * nu) * (exActual + nu * eyActual);
    const sy = E / (1 - nu * nu) * (eyActual + nu * exActual);
    const txy = E / (2 * (1 + nu)) * gammaActual;

    const stressAverage = (sx + sy) / 2;

    const stressRadius = Math.sqrt(
        Math.pow((sx - sy) / 2, 2) + txy * txy
    );

    const stressAngle =
        0.5 * Math.atan2(2 * txy, sx - sy) * 180 / Math.PI;

    document.getElementById("rosetteResults").innerHTML = `
        <h3>Calculated Strains</h3>

        <p>Normal strain X: ${ex.toFixed(3)} με</p>
        <p>Normal strain Y: ${ey.toFixed(3)} με</p>
        <p>Engineering shear strain: ${gamma.toFixed(3)} με</p>

        <h3>Principal Strains</h3>

        <p>Maximum principal strain (ε1): ${e1.toFixed(3)} με</p>
        <p>Minimum principal strain (ε2): ${e2.toFixed(3)} με</p>

        <h3>Principal Strain Directions</h3>

        <p>ε1 direction: ${directionText(principalAngle, radius)}</p>
        <p>ε2 direction: ${directionText(secondPrincipalAngle, radius)}</p>
        <p>Measured counterclockwise from the positive x-axis.</p>

        <h3>Calculated Plane Stresses</h3>

        <p>σx: ${sx.toFixed(3)} MPa</p>
        <p>σy: ${sy.toFixed(3)} MPa</p>
        <p>τxy: ${txy.toFixed(3)} MPa</p>

        <h3>Principal Stress Results</h3>

        <p>Maximum principal stress: ${(stressAverage + stressRadius).toFixed(3)} MPa</p>
        <p>Minimum principal stress: ${(stressAverage - stressRadius).toFixed(3)} MPa</p>

        <h3>Principal Stress Direction</h3>

        <p>σ1 direction: ${directionText(stressAngle, stressRadius)}</p>
        <p>σ2 direction: ${directionText(stressAngle + 90, stressRadius)}</p>
    `;
}


// ==========================================
// 6. INITIAL CALCULATIONS ON PAGE LOAD
// ==========================================

calculateStress();
calculateRosette();

// ==========================================
// 7. ENGINEERING VALIDATION
// ==========================================

function runValidation() {

    const tolerance = 0.01;

    const tests = [];

    function compare(testName, parameter, expected, actual) {

        const error = Math.abs(expected - actual);

        tests.push({
            testName,
            parameter,
            expected,
            actual,
            error,
            passed: error <= tolerance
        });
    }

    // --------------------------------------
    // TEST 1: STRESS TRANSFORMATION
    // --------------------------------------

    {
        const sx = 80;
        const sy = 20;
        const txy = 30;
        const angle = 30 * Math.PI / 180;

        const avg = (sx + sy) / 2;

        const R = Math.sqrt(
            Math.pow((sx - sy) / 2, 2) + txy * txy
        );

        const s1 = avg + R;
        const s2 = avg - R;

        const thetaP =
            0.5 * Math.atan2(2 * txy, sx - sy) * 180 / Math.PI;

        const sn = avg
            + ((sx - sy) / 2) * Math.cos(2 * angle)
            + txy * Math.sin(2 * angle);

        const tau = -((sx - sy) / 2) * Math.sin(2 * angle)
            + txy * Math.cos(2 * angle);

        const name = "Stress Test 1";

        compare(name, "Average stress (MPa)", 50, avg);
        compare(name, "Principal stress 1 (MPa)", 92.426407, s1);
        compare(name, "Principal stress 2 (MPa)", 7.573593, s2);
        compare(name, "Principal direction (degrees)", 22.5, thetaP);
        compare(name, "Maximum shear (MPa)", 42.426407, R);
        compare(name, "Normal stress (MPa)", 90.980762, sn);
        compare(name, "Shear stress (MPa)", -10.980762, tau);
    }

    // --------------------------------------
    // TEST 2: STRESS TRANSFORMATION
    // --------------------------------------

    {
        const sx = -40;
        const sy = 60;
        const txy = -20;
        const angle = -15 * Math.PI / 180;

        const avg = (sx + sy) / 2;

        const R = Math.sqrt(
            Math.pow((sx - sy) / 2, 2) + txy * txy
        );

        const s1 = avg + R;
        const s2 = avg - R;

        const thetaP =
            0.5 * Math.atan2(2 * txy, sx - sy) * 180 / Math.PI;

        const sn = avg
            + ((sx - sy) / 2) * Math.cos(2 * angle)
            + txy * Math.sin(2 * angle);

        const tau = -((sx - sy) / 2) * Math.sin(2 * angle)
            + txy * Math.cos(2 * angle);

        const name = "Stress Test 2";

        compare(name, "Average stress (MPa)", 10, avg);
        compare(name, "Principal stress 1 (MPa)", 63.851648, s1);
        compare(name, "Principal stress 2 (MPa)", -43.851648, s2);
        compare(name, "Principal direction (degrees)", -79.099296, thetaP);
        compare(name, "Maximum shear (MPa)", 53.851648, R);
        compare(name, "Normal stress (MPa)", -23.301270, sn);
        compare(name, "Shear stress (MPa)", -42.320508, tau);
    }

    // --------------------------------------
    // TEST 3: RECTANGULAR ROSETTE
    // --------------------------------------

    {
        const ea = 500;
        const eb = 200;
        const ec = -100;

        const E = 200000;
        const nu = 0.3;

        const ex = ea;
        const ey = ec;
        const gamma = 2 * eb - ea - ec;

        const avg = (ex + ey) / 2;

        const R = Math.sqrt(
            Math.pow((ex - ey) / 2, 2) +
            Math.pow(gamma / 2, 2)
        );

        const e1 = avg + R;
        const e2 = avg - R;

        const sx = E / (1 - nu * nu) *
            (ex * 1e-6 + nu * ey * 1e-6);

        const sy = E / (1 - nu * nu) *
            (ey * 1e-6 + nu * ex * 1e-6);

        const tau = E / (2 * (1 + nu)) *
            gamma * 1e-6;

        const name = "Rectangular Rosette";

        compare(name, "X strain (microstrain)", 500, ex);
        compare(name, "Y strain (microstrain)", -100, ey);
        compare(name, "Shear strain (microstrain)", 0, gamma);
        compare(name, "Principal strain 1 (microstrain)", 500, e1);
        compare(name, "Principal strain 2 (microstrain)", -100, e2);
        compare(name, "X stress (MPa)", 103.296703, sx);
        compare(name, "Y stress (MPa)", 10.989011, sy);
        compare(name, "Shear stress (MPa)", 0, tau);
    }

    // --------------------------------------
    // TEST 4: DELTA ROSETTE
    // --------------------------------------

    {
        const ea = 300;
        const eb = 100;
        const ec = -100;

        const E = 200000;
        const nu = 0.3;

        const ex = ea;

        const ey = (2 / 3) *
            (eb + ec - ea / 2);

        const gamma = (2 / Math.sqrt(3)) *
            (eb - ec);

        const avg = (ex + ey) / 2;

        const R = Math.sqrt(
            Math.pow((ex - ey) / 2, 2) +
            Math.pow(gamma / 2, 2)
        );

        const e1 = avg + R;
        const e2 = avg - R;

        const thetaP =
            0.5 * Math.atan2(gamma, ex - ey) * 180 / Math.PI;

        const sx = E / (1 - nu * nu) *
            (ex * 1e-6 + nu * ey * 1e-6);

        const sy = E / (1 - nu * nu) *
            (ey * 1e-6 + nu * ex * 1e-6);

        const tau = E / (2 * (1 + nu)) *
            gamma * 1e-6;

        const avgS = (sx + sy) / 2;

        const RS = Math.sqrt(
            Math.pow((sx - sy) / 2, 2) + tau * tau
        );

        const name = "Delta Rosette";

        compare(name, "X strain (microstrain)", 300, ex);
        compare(name, "Y strain (microstrain)", -100, ey);
        compare(name, "Shear strain (microstrain)", 230.940108, gamma);
        compare(name, "Principal strain 1 (microstrain)", 330.940108, e1);
        compare(name, "Principal strain 2 (microstrain)", -130.940108, e2);
        compare(name, "Principal direction (degrees)", 15, thetaP);
        compare(name, "X stress (MPa)", 59.340659, sx);
        compare(name, "Y stress (MPa)", -2.197802, sy);
        compare(name, "Shear stress (MPa)", 17.765393, tau);
        compare(name, "Principal stress 1 (MPa)", 64.101, avgS + RS);
        compare(name, "Principal stress 2 (MPa)", -6.958, avgS - RS);
    }

    // --------------------------------------
    // DISPLAY VALIDATION RESULTS
    // --------------------------------------

    const passed = tests.filter(t => t.passed).length;
    const failed = tests.length - passed;

    document.getElementById("validationSummary").innerHTML = `
        <h3>Validation Summary</h3>
        <p>Total comparisons: ${tests.length}</p>
        <p class="validation-pass">Passed: ${passed}</p>
        <p class="validation-fail">Failed: ${failed}</p>
        <h3>${failed === 0
            ? "All validation comparisons passed."
            : "Some comparisons need investigation."}</h3>
        <p>Acceptance tolerance: ±${tolerance} (in the relevant units).</p>
    `;

    const groups = [...new Set(tests.map(t => t.testName))];

    let html = "";

    groups.forEach(group => {

        html += `
            <div class="validation-group">
                <h3>${group}</h3>

                <table class="validation-table">
                    <thead>
                        <tr>
                            <th>Parameter</th>
                            <th>Expected</th>
                            <th>Calculated</th>
                            <th>Absolute Error</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        tests.filter(t => t.testName === group).forEach(t => {

            html += `
                <tr>
                    <td>${t.parameter}</td>
                    <td>${t.expected.toFixed(3)}</td>
                    <td>${t.actual.toFixed(3)}</td>
                    <td>${t.error.toFixed(6)}</td>
                    <td class="${t.passed ? "validation-pass" : "validation-fail"}">
                        ${t.passed ? "PASS" : "FAIL"}
                    </td>
                </tr>
            `;
        });

        html += `
                    </tbody>
                </table>
            </div>
        `;
    });

    document.getElementById("validationResults").innerHTML = html;
}

// Run validation automatically when the page opens.
runValidation();

// ==========================================
// 8. LIGHT AND DARK MODE
// ==========================================

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        themeToggle.textContent = "Light Mode";
    } else {
        themeToggle.textContent = "Dark Mode";
    }

});
// ==========================================
// 9. PDF ENGINEERING REPORT
// ==========================================
// Capture a canvas diagram as a PNG image.
function captureCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);

    if (!canvas) {
        return null;
    }

    return canvas.toDataURL("image/png");
}
function generatePDFReport() {

    // Check whether jsPDF has loaded.
    if (!window.jspdf) {
        alert("PDF library not loaded. Please check your internet connection.");
        return;
    }

    const { jsPDF } = window.jspdf;

    // Create a new PDF document.
    const doc = new jsPDF();
// Capture both engineering diagrams.
const mohrImage = captureCanvas("mohrCanvas");
const stressElementImage = captureCanvas("stressElementCanvas");
    console.log("Mohr image:", mohrImage);
console.log("Stress element image:", stressElementImage);
    console.log("Mohr canvas:", document.getElementById("mohrCanvas"));
console.log("Mohr image:", mohrImage);
    // Report heading.
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("STRESS AND STRAIN ANALYSIS REPORT", 105, 20, {
        align: "center"
    });

    // Report date.
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    const reportDate = new Date().toLocaleString();

    doc.text("Generated: " + reportDate, 15, 32);

    // Report divider.
    doc.setDrawColor(37, 99, 235);
    doc.line(15, 38, 195, 38);

    // Stress analysis heading.
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("1. STRESS TRANSFORMATION", 15, 50);

    // Stress input values.
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    doc.text("X stress: " + document.getElementById("sx").value + " MPa", 15, 62);
    doc.text("Y stress: " + document.getElementById("sy").value + " MPa", 15, 70);
    doc.text("Shear stress: " + document.getElementById("txy").value + " MPa", 15, 78);
    doc.text("Plane angle: " + document.getElementById("angle").value + " degrees", 15, 86);

    // Capture calculated stress results.
    const stressText = document.getElementById("stressResults").innerText;

    let y = 100;

    doc.setFont("helvetica", "bold");
    doc.text("Calculated Stress Results", 15, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    y += 8;

    const stressLines = doc.splitTextToSize(stressText, 175);

    stressLines.forEach(line => {

        if (y > 275) {
            doc.addPage();
            y = 20;
        }

        doc.text(line, 15, y);
        y += 6;
    });
// Add Mohr's Circle diagram.
if (mohrImage) {
    if (y > 210) {
        doc.addPage();
        y = 20;
    }

    y += 10;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Mohr's Circle Diagram", 15, y);

    y += 5;

    doc.addImage(mohrImage, "PNG", 15, y, 170, 110);
}
    // Start strain analysis on a new page.
    doc.addPage();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("2. STRAIN ROSETTE ANALYSIS", 15, 20);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    doc.text("Rosette type: " + document.getElementById("rosette").value, 15, 32);
    doc.text("Gauge A: " + document.getElementById("ea").value + " microstrain", 15, 42);
    doc.text("Gauge B: " + document.getElementById("eb").value + " microstrain", 15, 52);
    doc.text("Gauge C: " + document.getElementById("ec").value + " microstrain", 15, 62);
    doc.text("Young's modulus: " + document.getElementById("young").value + " GPa", 15, 72);
    doc.text("Poisson's ratio: " + document.getElementById("poisson").value, 15, 82);

    // Capture calculated strain results.
    const rosetteText = document.getElementById("rosetteResults").innerText;

    doc.setFont("helvetica", "bold");
    doc.text("Calculated Strain Results", 15, 98);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    y = 108;

    const rosetteLines = doc.splitTextToSize(rosetteText, 175);

    rosetteLines.forEach(line => {

        if (y > 275) {
            doc.addPage();
            y = 20;
        }

        doc.text(line, 15, y);
        y += 6;
    });
// Add Rotated Stress Element diagram.
if (stressElementImage) {

    doc.addPage();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("3. ROTATED STRESS ELEMENT", 15, 20);

    doc.addImage(
        stressElementImage,
        "PNG",
        15,
        35,
        180,
        126
    );
}
  // ==========================================
// ADD PAGE NUMBERS AND REPORT FOOTERS
// ==========================================

const pageCount = doc.internal.getNumberOfPages();

for (let i = 1; i <= pageCount; i++) {

    doc.setPage(i);

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);

    doc.text(
        "Stress and Strain Analysis Report",
        15,
        pageHeight - 10
    );

    doc.text(
        "Page " + i + " of " + pageCount,
        pageWidth - 15,
        pageHeight - 10,
        { align: "right" }
    );
}  
    // Save the PDF.
    doc.save("Stress_and_Strain_Analysis_Report.pdf");
}

// Connect the PDF button.
document.getElementById("generateReport").addEventListener("click", generatePDFReport);
