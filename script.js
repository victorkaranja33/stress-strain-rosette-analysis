
function calculateStress() {
    const sx = Number(document.getElementById("sx").value);
    const sy = Number(document.getElementById("sy").value);
    const txy = Number(document.getElementById("txy").value);
    const angle = Number(document.getElementById("angle").value);

    const theta = angle * Math.PI / 180;

    const average = (sx + sy) / 2;
    const radius = Math.sqrt(
        Math.pow((sx - sy) / 2, 2) + Math.pow(txy, 2)
    );

    const s1 = average + radius;
    const s2 = average - radius;

    const principalAngle = 0.5 * Math.atan2(
        2 * txy, sx - sy
    ) * 180 / Math.PI;

    const normalStress = average
        + ((sx - sy) / 2) * Math.cos(2 * theta)
        + txy * Math.sin(2 * theta);

    const shearStress = -((sx - sy) / 2) * Math.sin(2 * theta)
        + txy * Math.cos(2 * theta);

    document.getElementById("stressResults").innerHTML = `
        <h3>Stress Results</h3>
        <p>Average stress: ${average.toFixed(3)} MPa</p>
        <p>Mohr's circle radius: ${radius.toFixed(3)} MPa</p>
        <p>Maximum principal stress: ${s1.toFixed(3)} MPa</p>
        <p>Minimum principal stress: ${s2.toFixed(3)} MPa</p>
        <p>Principal direction: ${principalAngle.toFixed(3)}°</p>
        <p>Maximum in-plane shear: ${radius.toFixed(3)} MPa</p>
        <p>Normal stress on selected plane: ${normalStress.toFixed(3)} MPa</p>
        <p>Shear stress on selected plane: ${shearStress.toFixed(3)} MPa</p>
    `;
}


function calculateRosette() {
    const type = document.getElementById("rosette").value;

    const ea = Number(document.getElementById("ea").value);
    const eb = Number(document.getElementById("eb").value);
    const ec = Number(document.getElementById("ec").value);

    const E = Number(document.getElementById("young").value) * 1000;
    const nu = Number(document.getElementById("poisson").value);

    if (E <= 0 || nu <= -1 || nu >= 0.5) {
        document.getElementById("rosetteResults").innerHTML =
            "Please enter a valid Young's modulus and Poisson's ratio.";
        return;
    }

    let ex, ey, gamma;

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

    const principalAngle = 0.5 * Math.atan2(
        gamma, ex - ey
    ) * 180 / Math.PI;

    // Convert microstrain to dimensionless strain.
    const exActual = ex * 1e-6;
    const eyActual = ey * 1e-6;
    const gammaActual = gamma * 1e-6;

    // Plane stress equations; E is in MPa.
    const sx = E / (1 - nu * nu) * (exActual + nu * eyActual);
    const sy = E / (1 - nu * nu) * (eyActual + nu * exActual);
    const txy = E / (2 * (1 + nu)) * gammaActual;

    const stressAverage = (sx + sy) / 2;
    const stressRadius = Math.sqrt(
        Math.pow((sx - sy) / 2, 2) + txy * txy
    );

    document.getElementById("rosetteResults").innerHTML = `
        <h3>Strain Results</h3>
        <p>Normal strain X: ${ex.toFixed(3)} με</p>
        <p>Normal strain Y: ${ey.toFixed(3)} με</p>
        <p>Engineering shear strain: ${gamma.toFixed(3)} με</p>
        <p>Maximum principal strain: ${e1.toFixed(3)} με</p>
        <p>Minimum principal strain: ${e2.toFixed(3)} με</p>
        <p>Principal direction: ${principalAngle.toFixed(3)}°</p>

        <h3>Calculated Plane Stress</h3>
        <p>σx: ${sx.toFixed(3)} MPa</p>
        <p>σy: ${sy.toFixed(3)} MPa</p>
        <p>τxy: ${txy.toFixed(3)} MPa</p>
        <p>Maximum principal stress: ${(stressAverage + stressRadius).toFixed(3)} MPa</p>
        <p>Minimum principal stress: ${(stressAverage - stressRadius).toFixed(3)} MPa</p>
    `;
}

// Display initial example calculations.
calculateStress();
calculateRosette();
