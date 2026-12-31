/*

Extra Credit
1. Adjustable car speed (+ / -)
2. Adjustable camera speed ([ / ])
3. Adjustable reflection (R / F)
4. Adjustable refraction (T / G)

*/
let gl;
let program;

let carMove = 0;
let carSpeed = 0.02;
let animationOn = false;
let cameraMove = 0;
let cameraSpeed = 0.015;
let cameraAnimationOn = false;
let shadowOn = true;
let pointLightOn = true;
let reflectivity = 0.5;
let refractivity = 0.5;

let lamp;
let car;
let street;
let bunny;

let stack = [];
let mvMatrix;
let defaultTexture;
let shadowProjectionMatrix;
let skyboxPoints = [];
let skyboxTexCoords = [];
let skyboxTexture;
let cubeMap;

// Initialize WebGL, shaders, models, textures, and rendering.
function main() {
    // Retrieve <canvas> element
    let canvas = document.getElementById('webgl');

    // Get the rendering context for WebGL
    gl = WebGLUtils.setupWebGL(canvas, undefined);

    //Check that the return value is not null.
    if (!gl) {
        console.log('Failed to get the rendering context for WebGL');
        return;
    }

    // Set viewport
    gl.viewport(0, 0, canvas.width, canvas.height);

    // Set clear color
    gl.clearColor(0.0, 0.0, 0.0, 1.0);

    window.addEventListener("keydown", handleKeyPress);

    gl.enable(gl.DEPTH_TEST);

    // Initialize shaders
    program = initShaders(gl, "vshader", "fshader");
    gl.useProgram(program);
    setupLighting();
    setupShadow();
    configureDefaultTexture();
    configureCubeMap();

    // Get the lamp
    lamp = new Model(
        "https://web.cs.wpi.edu/~jmcuneo/cs4731/project3/lamp.obj",
        "https://web.cs.wpi.edu/~jmcuneo/cs4731/project3/lamp.mtl");

    // Get the car
    car = new Model(
        "https://web.cs.wpi.edu/~jmcuneo/cs4731/project3/car.obj",
        "https://web.cs.wpi.edu/~jmcuneo/cs4731/project3/car.mtl");

    // Get the street
    street = new Model(
        "https://web.cs.wpi.edu/~jmcuneo/cs4731/project3/street.obj",
        "https://web.cs.wpi.edu/~jmcuneo/cs4731/project3/street.mtl");

    // Get the bunny
    bunny = new Model(
        "https://web.cs.wpi.edu/~jmcuneo/cs4731/project3/bunny.obj",
        "https://web.cs.wpi.edu/~jmcuneo/cs4731/project3/bunny.mtl");

    loadModelTexture(street);
    skyboxCube();
    loadSkyboxTexture();

    let thisProj = perspective(60, canvas.width / canvas.height, 0.1, 100.0);
    let projMatrix = gl.getUniformLocation(program, "projMatrix");
    gl.uniformMatrix4fv(projMatrix, false, flatten(thisProj));

    if (!street.objParsed || !street.mtlParsed ||
        !car.objParsed || !car.mtlParsed ||
        !lamp.objParsed || !lamp.mtlParsed ||
        !bunny.objParsed || !bunny.mtlParsed) {
        requestAnimationFrame(render);
        return;
    }

    render();
}

// Load the texture image for a model.
function loadModelTexture(model) {
    if (!model.textured || !model.imagePath) {
        return;
    }

    let image = new Image();
    image.crossOrigin = "";
    image.src = model.imagePath;

    // Configure the texture after the image finishes loading.
    image.onload = function() {
        model.texture = configureTexture(image);
    };
}

// Load the texture used for the skybox.
function loadSkyboxTexture() {
    let image = new Image();
    image.crossOrigin = "";
    image.src = "https://raw.githubusercontent.com/zjm200410/CS-4731/main/StarSky.png";

    image.onload = function () {
        skyboxTexture = configureTexture(image);
    };
}

// Initialize the point light, spotlight, and material properties.
function setupLighting() {

    // Define the point light properties.
    let lightPosition = vec4(1.0, 3.0, 2.0, 1.0);
    let lightAmbient = vec4(0.2, 0.2, 0.2, 1.0);
    let lightDiffuse = vec4(1.0, 1.0, 1.0, 1.0);
    let lightSpecular = vec4(1.0, 1.0, 1.0, 1.0);

    // Define the material properties used for Phong shading.
    let materialAmbient = vec4(0.3, 0.3, 0.3, 1.0);
    let materialDiffuse = vec4(0.8, 0.8, 0.8, 1.0);
    let materialSpecular = vec4(1.0, 1.0, 1.0, 1.0);
    let materialShininess = 20.0;

    // Send the point light and material parameters to the shader.
    gl.uniform4fv(gl.getUniformLocation(program, "lightDiffuse"), flatten(lightDiffuse));
    gl.uniform4fv(gl.getUniformLocation(program, "materialDiffuse"), flatten(materialDiffuse));
    gl.uniform4fv(gl.getUniformLocation(program, "lightSpecular"), flatten(lightSpecular));
    gl.uniform4fv(gl.getUniformLocation(program, "materialSpecular"), flatten(materialSpecular));
    gl.uniform4fv(gl.getUniformLocation(program, "lightAmbient"), flatten(lightAmbient));
    gl.uniform4fv(gl.getUniformLocation(program, "materialAmbient"), flatten(materialAmbient));

    gl.uniform4fv(gl.getUniformLocation(program, "lightPosition"), flatten(lightPosition));
    gl.uniform1f(gl.getUniformLocation(program, "shininess"), materialShininess);

    let lightDirection = vec3(-0.9, -1.0, -2.0);
    let spotlightCutoff = 0.99;

    // Configure the spotlight direction and cutoff angle.
    gl.uniform3fv(gl.getUniformLocation(program, "spotlightDirection"), flatten(lightDirection));
    gl.uniform1f(gl.getUniformLocation(program, "spotlightCutoff"), spotlightCutoff);
}

// Enable or disable the point light while keeping the ambient light.
function updatePointLight() {

    // Update the point light based on the current toggle state.
    if (pointLightOn) {
        gl.uniform4fv(gl.getUniformLocation(program, "lightDiffuse"), flatten(vec4(1.0, 1.0, 1.0, 1.0)));
        gl.uniform4fv(gl.getUniformLocation(program, "lightSpecular"), flatten(vec4(1.0, 1.0, 1.0, 1.0)));
    } else {
        gl.uniform4fv(gl.getUniformLocation(program, "lightDiffuse"), flatten(vec4(0.0, 0.0, 0.0, 1.0)));
        gl.uniform4fv(gl.getUniformLocation(program, "lightSpecular"), flatten(vec4(0.0, 0.0, 0.0, 1.0)));
    }

    // Keep the ambient light enabled.
    gl.uniform4fv(gl.getUniformLocation(program, "lightAmbient"), flatten(vec4(0.2, 0.2, 0.2, 1.0)));
}

function configureDefaultTexture() {
    defaultTexture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, defaultTexture);

    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    // Fill the texture with white pixels.
    gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        2,
        2,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([
            255, 255, 255, 255,
            255, 255, 255, 255,
            255, 255, 255, 255,
            255, 255, 255, 255
        ])
    );

    // Use nearest filtering for the default texture.
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    gl.uniform1i(gl.getUniformLocation(program, "tex0"), 0);
}

function configureTexture(image) {
    let tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);

    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);

    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    gl.uniform1i(gl.getUniformLocation(program, "tex0"), 0);

    return tex;
}

// Create a simple cube-map texture for reflection and refraction.
function configureCubeMap() {
    cubeMap = gl.createTexture();

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, cubeMap);

    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    // Create one color for each face of the cube map.
    let red = new Uint8Array([255, 0, 0, 255]);
    let green = new Uint8Array([0, 255, 0, 255]);
    let blue = new Uint8Array([0, 0, 255, 255]);
    let cyan = new Uint8Array([0, 255, 255, 255]);
    let magenta = new Uint8Array([255, 0, 255, 255]);
    let yellow = new Uint8Array([255, 255, 0, 255]);

    // Upload all six faces of the cube map.
    gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, red);
    gl.texImage2D(gl.TEXTURE_CUBE_MAP_NEGATIVE_X, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, yellow);
    gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_Y, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, green);
    gl.texImage2D(gl.TEXTURE_CUBE_MAP_NEGATIVE_Y, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, cyan);
    gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_Z, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, blue);
    gl.texImage2D(gl.TEXTURE_CUBE_MAP_NEGATIVE_Z, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, magenta);

    gl.uniform1i(gl.getUniformLocation(program, "texMap"), 1);
}

// Build the projection matrix used for planar shadows.
function setupShadow() {

    // Position of the point light used to project shadows.
    let light = vec3(1.0, 3.0, 2.0);

    // Build the shadow projection matrix.
    let m = mat4();
    m[3][3] = 0;
    m[3][1] = -1 / light[1];

    shadowProjectionMatrix = mult(m, translate(-light[0], -light[1], -light[2]));
    shadowProjectionMatrix = mult(translate(light[0], light[1], light[2]), shadowProjectionMatrix);
}

// Create one textured face of the skybox cube.
function Quad(a, b, c, d) {
    let texCoord = [
        vec2(0.0, 0.0),
        vec2(0.0, 1.0),
        vec2(1.0, 1.0),
        vec2(1.0, 0.0)
    ];

    let vertices = [
        vec4(-0.5, -0.5,  0.5, 1.0),
        vec4(-0.5,  0.5,  0.5, 1.0),
        vec4( 0.5,  0.5,  0.5, 1.0),
        vec4( 0.5, -0.5,  0.5, 1.0),
        vec4(-0.5, -0.5, -0.5, 1.0),
        vec4(-0.5,  0.5, -0.5, 1.0),
        vec4( 0.5,  0.5, -0.5, 1.0),
        vec4( 0.5, -0.5, -0.5, 1.0)
    ];

    // Build two triangles for one face.
    skyboxPoints.push(vertices[a]);
    skyboxTexCoords.push(texCoord[0]);

    skyboxPoints.push(vertices[b]);
    skyboxTexCoords.push(texCoord[1]);

    skyboxPoints.push(vertices[c]);
    skyboxTexCoords.push(texCoord[2]);

    skyboxPoints.push(vertices[a]);
    skyboxTexCoords.push(texCoord[0]);

    skyboxPoints.push(vertices[c]);
    skyboxTexCoords.push(texCoord[2]);

    skyboxPoints.push(vertices[d]);
    skyboxTexCoords.push(texCoord[3]);
}

// Generate all six faces of the skybox.
function skyboxCube() {
    Quad(1, 0, 3, 2);
    Quad(2, 3, 7, 6);
    Quad(0, 4, 7, 3);
    Quad(5, 1, 2, 6);
    Quad(6, 7, 4, 5);
    Quad(5, 4, 0, 1);
}

// Handle all keyboard interactions.
function handleKeyPress(event) {

    switch (event.key) {
        // Press A for Car Animation
        case "a":
        case "A":
            animationOn = !animationOn;
            break;

        // Press C for Camera Animation
        case "c":
        case "C":
            cameraAnimationOn = !cameraAnimationOn;
            break;

        // Press S to enable/disable Shadow
        case "s":
        case "S":
            shadowOn = !shadowOn;
            break;

        // Extra: Press L to enable/disable Lights
        case "l":
        case "L":
            pointLightOn = !pointLightOn;
            break;

        // Extra: Press = or + to increase car speed
        case "+":
        case "=":
            carSpeed = Math.min(0.1, carSpeed + 0.005);
            break;

        // Extra: Press - or _ to decrease car speed
        case "-":
        case "_":
            carSpeed = Math.max(0.005, carSpeed - 0.005);
            break;

        // Extra: Press } or ] to increase camera speed
        case "}":
        case "]":
            cameraSpeed = Math.min(0.05, cameraSpeed + 0.005);
            break;

        // Extra: Press { or [ to decrease camera speed
        case "{":
        case "[":
            cameraSpeed = Math.max(0.005, cameraSpeed - 0.005);
            break;

        // Extra: Press R to increase reflectivity
        case "r":
        case "R":
            reflectivity = Math.min(1.0, reflectivity + 0.1);
            break;

        // Extra: Press F to decrease reflectivity
        case "f":
        case "F":
            reflectivity = Math.max(0.0, reflectivity - 0.1);
            break;

        // Extra: Press T to increase refractivity
        case "t":
        case "T":
            refractivity = Math.min(1.0, refractivity + 0.1);
            break;

        // Extra: Press G to decrease refractivity
        case "g":
        case "G":
            refractivity = Math.max(0.0, refractivity - 0.1);
            break;
    }
}

// Render one animation frame.
function render() {

    // Update the car animation.
    if (animationOn) {
        carMove += carSpeed;
    }

    // Compute the camera position.
    let camera;
    camera = vec3(
        6.5 * Math.sin(cameraMove),
        3.0,
        6.5 * Math.cos(cameraMove)
    );

    // Update the animated camera.
    if (cameraAnimationOn) {
        cameraMove += cameraSpeed;
    }

    let cameraMatrix = lookAt(
        camera,
        vec3(0, 0, 0),
        vec3(0, 1, 0)
    );

    let cameraLoc = gl.getUniformLocation(program, "cameraMatrix");
    gl.uniformMatrix4fv(cameraLoc, false, flatten(cameraMatrix));
    mvMatrix = mat4();

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    updatePointLight();

    drawSkybox();
    drawStreet();
    drawLampCarBunny();

    if (shadowOn && pointLightOn) {
        drawCarBunnyShadow();
    }

    requestAnimationFrame(render);
}

// Store the root node of the hierarchy.
function Tree(root) {
    this.root = root;
}

// Store one model and its local transformation.
function Node(model, modelMatrix) {
    this.model = model;
    this.modelMatrix = modelMatrix;
    this.children = [];
}

// Draw the textured street model.
function drawStreet() {
    let streetMatrix = mat4();
    drawModel(street, streetMatrix, false, false, false);
}

// Build the hierarchical model.
function drawLampCarBunny() {
    let radius = 2.8;

    let carX = Math.cos(carMove) * radius;
    let carZ = Math.sin(carMove) * radius;
    let carRotation = -carMove * 180.0 / Math.PI;

    // Father: lamp
    let lampNode = new Node(
        lamp,
        mult(
            translate(0.0, 0.0, 0.0),
            scalem(1.0, 1.0, 1.0)
        )
    );

    // Son: car orbits around the lamp
    let carNode = new Node(
        car,
        mult(
            translate(carX, 0.0, carZ),
            mult(
                rotateY(carRotation),
                scalem(0.9, 0.9, 0.9)
            )
        )
    );

    // Grandson: bunny on the car
    let bunnyNode = new Node(
        bunny,
        mult(
            translate(0.0, 1.2, -0.4),
            scalem(1.0, 1.0, 1.0)
        )
    );

    carNode.children.push(bunnyNode);
    lampNode.children.push(carNode);

    let lampTree = new Tree(lampNode);
    hierarchy(lampTree.root);
}

// Traverse the hierarchy recursively
function hierarchy(node) {
    let modelMatrix = node.modelMatrix;
    let model = node.model;
    let children = node.children;

    // Save the current transformation.
    stack.push(mvMatrix);
    mvMatrix = mult(mvMatrix, modelMatrix);
    drawModel(model, mvMatrix, false, model === car, model === bunny);

    // Visit all child nodes.
    for (let i = 0; i < children.length; i++) {
        hierarchy(children[i]);
    }

    // Restore the previous transformation.
    mvMatrix = stack.pop();
}

// Render projection shadows for the animated car and bunny.
function drawCarBunnyShadow() {
    let radius = 2.8;

    let carX = Math.cos(carMove) * radius;
    let carZ = Math.sin(carMove) * radius;
    let carRotation = -carMove * 180.0 / Math.PI;

    let carMatrix = mult(
        translate(carX, 0.0, carZ),
        mult(
            rotateY(carRotation),
            scalem(0.9, 0.9, 0.9)
        )
    );

    drawModel(car, carMatrix, true, false, false);

    let bunnyOnCarMatrix = mult(
        translate(0.0, 1.2, -0.4),
        scalem(1.0, 1.0, 1.0)
    );

    let bunnyMatrix = mult(carMatrix, bunnyOnCarMatrix);
    drawModel(bunny, bunnyMatrix, true, false, false);
}

// Enable skybox rendering.
function drawSkybox() {

    // Enable skybox rendering mode.
    gl.uniform1i(gl.getUniformLocation(program, "isSkybox"), 1);

    let skyboxMatrix = scalem(30.0, 30.0, 30.0);
    gl.uniformMatrix4fv(gl.getUniformLocation(program, "modelMatrix"), false, flatten(skyboxMatrix));
    gl.uniformMatrix4fv(gl.getUniformLocation(program, "shadowMatrix"), false, flatten(mat4()));

    // Upload the skybox geometry.
    let vBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(skyboxPoints), gl.STATIC_DRAW);

    let vPosition = gl.getAttribLocation(program, "vPosition");
    gl.vertexAttribPointer(vPosition, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vPosition);

    let tBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(skyboxTexCoords), gl.STATIC_DRAW);

    let vTexCoord = gl.getAttribLocation(program, "vTexCoord");
    gl.vertexAttribPointer(vTexCoord, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vTexCoord);

    // Bind the skybox texture.
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, null);

    if (skyboxTexture) {
        gl.bindTexture(gl.TEXTURE_2D, skyboxTexture);
    } else {
        gl.bindTexture(gl.TEXTURE_2D, defaultTexture);
    }

    gl.uniform1i(gl.getUniformLocation(program, "tex0"), 0);
    gl.drawArrays(gl.TRIANGLES, 0, skyboxPoints.length);

    // Restore normal rendering mode.
    gl.uniform1i(gl.getUniformLocation(program, "isSkybox"), 0);
    gl.uniform1i(gl.getUniformLocation(program, "isShadow"), 0);
}

// Draw one model with optional shadow, reflection, and refraction.
function drawModel(model, modelMatrix, isShadow, isReflection, isRefraction) {

    // Configure the rendering mode for this model.
    gl.uniform1i(gl.getUniformLocation(program, "isSkybox"), 0);
    gl.uniform1i(gl.getUniformLocation(program, "isReflection"), isReflection ? 1 : 0);
    gl.uniform1i(gl.getUniformLocation(program, "isRefraction"), isRefraction ? 1 : 0);
    gl.uniform1f(gl.getUniformLocation(program, "reflectivity"), reflectivity);
    gl.uniform1f(gl.getUniformLocation(program, "refractivity"), refractivity);

    if (isShadow) {
        gl.uniform1i(gl.getUniformLocation(program, "isShadow"), 1);
    } else {
        gl.uniform1i(gl.getUniformLocation(program, "isShadow"), 0);
    }

    // Convert OBJ data into GPU arrays.
    let modelPoints = [];
    let modelNormals = [];
    let modelTexCoords = [];

    for (let i = 0; i < model.faces.length; i++) {
        let face = model.faces[i];

        for (let j = 0; j < face.faceVertices.length; j++) {
            modelPoints.push(face.faceVertices[j]);

            if (face.faceNormals && face.faceNormals.length > j) {
                modelNormals.push(face.faceNormals[j]);
            } else {
                modelNormals.push(vec4(0.0, 1.0, 0.0, 0.0));
            }

            if (face.faceTexCoords && face.faceTexCoords.length > j) {
                modelTexCoords.push(face.faceTexCoords[j]);
            } else {
                modelTexCoords.push(vec2(0.0, 0.0));
            }
        }
    }

    // Upload geometry to GPU buffers.
    let vBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(modelPoints), gl.STATIC_DRAW);

    let vPosition = gl.getAttribLocation(program, "vPosition");
    gl.vertexAttribPointer(vPosition, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vPosition);

    let nBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, nBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(modelNormals), gl.STATIC_DRAW);

    let vNormal = gl.getAttribLocation(program, "vNormal");
    gl.vertexAttribPointer(vNormal, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vNormal);

    let tBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(modelTexCoords), gl.STATIC_DRAW);

    let vTexCoord = gl.getAttribLocation(program, "vTexCoord");
    gl.vertexAttribPointer(vTexCoord, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vTexCoord);

    let modelLoc = gl.getUniformLocation(program, "modelMatrix");
    gl.uniformMatrix4fv(modelLoc, false, flatten(modelMatrix));

    // Apply the shadow projection matrix if needed.
    let shadowLoc = gl.getUniformLocation(program, "shadowMatrix");
    if (isShadow) {
        gl.uniformMatrix4fv(shadowLoc, false, flatten(shadowProjectionMatrix));
    } else {
        gl.uniformMatrix4fv(shadowLoc, false, flatten(mat4()));
    }

    // Read the diffuse material color from the MTL file.
    let materialDiffuse = vec4(0.8, 0.8, 0.8, 1.0);

    if (model.faces.length > 0) {
        let firstFace = model.faces[0];
        let firstColor = model.diffuseMap.get(firstFace.material);

        if (firstColor) {
            materialDiffuse = vec4(firstColor[0], firstColor[1], firstColor[2], firstColor[3]);
        }
    }

    // Create a dimmer ambient version of the diffuse color.
    let materialAmbient = vec4(
        materialDiffuse[0] * 0.25,
        materialDiffuse[1] * 0.25,
        materialDiffuse[2] * 0.25,
        1.0
    );

    if (isShadow) {
        gl.uniform4fv(gl.getUniformLocation(program, "materialDiffuse"), flatten(vec4(0.0, 0.0, 0.0, 1.0)));
        gl.uniform4fv(gl.getUniformLocation(program, "materialAmbient"), flatten(vec4(0.0, 0.0, 0.0, 1.0)));
        gl.uniform4fv(gl.getUniformLocation(program, "materialSpecular"), flatten(vec4(0.0, 0.0, 0.0, 1.0)));
        gl.uniform1f(gl.getUniformLocation(program, "shininess"), 1.0);
    } else {
        gl.uniform4fv(gl.getUniformLocation(program, "materialDiffuse"), flatten(materialDiffuse));
        gl.uniform4fv(gl.getUniformLocation(program, "materialAmbient"), flatten(materialAmbient));
        gl.uniform4fv(gl.getUniformLocation(program, "materialSpecular"), flatten(vec4(1.0, 1.0, 1.0, 1.0)));
        gl.uniform1f(gl.getUniformLocation(program, "shininess"), 20.0);
    }

    // Bind the model texture.
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, null);

    if (isShadow) {
        gl.bindTexture(gl.TEXTURE_2D, defaultTexture);
    } else if (model.texture) {
        gl.bindTexture(gl.TEXTURE_2D, model.texture);
    } else {
        gl.bindTexture(gl.TEXTURE_2D, defaultTexture);
    }
    gl.uniform1i(gl.getUniformLocation(program, "tex0"), 0);

    // Bind the cube map used for reflection and refraction.
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, cubeMap);
    gl.uniform1i(gl.getUniformLocation(program, "texMap"), 1);

    gl.activeTexture(gl.TEXTURE0);

    // Render the model.
    gl.drawArrays(gl.TRIANGLES, 0, modelPoints.length);
}