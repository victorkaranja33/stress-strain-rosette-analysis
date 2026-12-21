
# Stress and Strain Rosette Analysis

## 1. Project Description

This project is an interactive web application developed to perform two-dimensional stress transformation and strain rosette analysis.

The application calculates:
- Principal stresses and their directions.
- Maximum in-plane shear stress.
- Normal and shear stresses on a selected plane.
- Normal and engineering shear strains.
- Principal strains and their directions.
- Principal stresses obtained from strain measurements using isotropic plane stress equations.

## 2. Equations Used

### 2.1 Two-Dimensional Stress Transformation

Average normal stress:

σavg = (σx + σy)/2

Mohr's circle radius:

R = √[((σx - σy)/2)² + τxy²]

Principal stresses:

σ1 = σavg + R

σ2 = σavg - R

Principal direction:

θp = 1/2 atan2(2τxy, σx - σy)

Maximum in-plane shear stress:

τmax = R

Normal stress on a selected plane:

σn = σavg + [(σx - σy)/2]cos(2θ) + τxy sin(2θ)

Shear stress on a selected plane:

τnt = -[(σx - σy)/2]sin(2θ) + τxy cos(2θ)

### 2.2 Strain Rosette Analysis

For a rectangular rosette (0°, 45°, 90°):

εx = εa

εy = εc

γxy = 2εb - εa - εc

For a delta rosette (0°, 60°, 120°):

εx = εa

εy = (2/3)(εb + εc - εa/2)

γxy = (2/√3)(εb - εc)

Principal strains:

ε1, ε2 = (εx + εy)/2 ± √[((εx - εy)/2)² + (γxy/2)²]

Principal strain direction:

θp = 1/2 atan2(γxy, εx - εy)

### 2.3 Strain-to-Stress Conversion

For isotropic materials under plane stress:

σx = E/(1 - ν²)(εx + νεy)

σy = E/(1 - ν²)(εy + νεx)

τxy = E/[2(1 + ν)]γxy

## 3. Assumptions

1. The material is homogeneous and isotropic.
2. The material behaves linearly elastically.
3. Small deformation theory applies.
4. Plane stress conditions are assumed for strain-to-stress conversion.
5. Young's modulus and Poisson's ratio are constant.
6. Strain measurements are taken from correctly oriented strain gauges.
7. The strain rosette gauges are arranged at their specified angles.

## 4. Sign Conventions

- Tensile normal stress is positive.
- Compressive normal stress is negative.
- Positive shear stress acts in the positive y-direction on the positive x-face.
- Angles are measured counterclockwise from the positive x-axis.
- Engineering shear strain is positive when the angle between the positive x and y directions decreases.
- Principal directions are calculated using the atan2 function and expressed in degrees.
- Strain inputs are in microstrain (με).
- Stress outputs are in MPa.

## 5. Validation

The application is checked against independently calculated reference cases.

### Test 1: Stress Transformation

Inputs:
- σx = 80 MPa
- σy = 20 MPa
- τxy = 30 MPa
- θ = 30°

Expected results:
- Average stress = 50 MPa
- Principal stress σ1 = 92.426 MPa
- Principal stress σ2 = 7.574 MPa
- Principal direction = 22.5°
- Maximum in-plane shear = 42.426 MPa
- Normal stress on selected plane = 90.981 MPa
- Shear stress on selected plane = -10.981 MPa

### Test 2: Stress Transformation

Inputs:
- σx = -40 MPa
- σy = 60 MPa
- τxy = -20 MPa
- θ = -15°

Expected results:
- Average stress = 10 MPa
- Principal stress σ1 = 63.852 MPa
- Principal stress σ2 = -43.852 MPa
- Principal direction = 100.901°
- Maximum in-plane shear = 53.852 MPa
- Normal stress on selected plane = -23.301 MPa
- Shear stress on selected plane = -42.321 MPa

### Test 3: Rectangular Rosette

Inputs:
- εa = 500 με
- εb = 200 με
- εc = -100 με
- E = 200 GPa
- ν = 0.3

Expected results:
- εx = 500 με
- εy = -100 με
- γxy = 0 με
- ε1 = 500 με
- ε2 = -100 με
- σx = 103.297 MPa
- σy = 10.989 MPa
- τxy = 0 MPa

### Test 4: Delta Rosette

Inputs:
- εa = 300 με
- εb = 100 με
- εc = -100 με
- E = 200 GPa
- ν = 0.3

Expected results:
- εx = 300 με
- εy = -100 με
- γxy = 230.940 με
- ε1 = 330.940 με
- ε2 = -130.940 με
- Principal direction = 15°
- σx = 59.341 MPa
- σy = -2.198 MPa
- τxy = 17.765 MPa
- Principal stress σ1 = 64.101 MPa
- Principal stress σ2 = -6.958 MPa

## 6. Technologies Used

- HTML5: Application structure.
- CSS3: User interface and styling.
- JavaScript: Engineering calculations and interactive functions.
- GitHub: Source code hosting.
- GitHub Pages: Application deployment.

## 7. How to Run

1. Open the deployed application using its GitHub Pages link.
2. Enter the required engineering values.
3. Select the appropriate strain rosette configuration.
4. Click the calculation button.
5. Review the calculated engineering results.

## 8. Conclusion

The application provides a computational approach to two-dimensional stress transformation and strain rosette analysis. Its calculations are checked against independently derived reference values to support accuracy and reliability.
