"use strict";

var fishScene = function() {
var canvas;
var gl;

var numTimesToSubdivide = 3;

var findex = 0; //get it because it's a fish and so it's findex haha

var fishPositionsArray = [];
var fishNormalsArray = [];

var fishVBuffer, fishNBuffer;

var meshIndex = 0;

var meshPositionsArray = [];
var meshNormalsArray = [];

var meshVBuffer, meshNBuffer;

// Flat colors for each object
var fishFlatColor = vec4(0.937, 0.561, 0.349, 1.0);  // salmon/orange
var meshFlatColor = vec4(0.86, 0.75, 0.47, 1.0);     // sand

var program;
var positionLoc;
var flatColorLoc;
var uTailAngle, uSideAngle, uRotate_tail, uRotate_side, uRotate_side2;
var uFishYTranslation;

// Texture program (sand mesh)
var texProgram;
var texPositionLoc, texNormalLoc, texCoordLoc;
var texModelViewLoc, texProjectionLoc, texNormalMatLoc;
var texLightPosLoc, texAmbientLoc, texDiffuseLoc, texSpecularLoc, texShininessLoc;
var sandTexture;
var meshTexCoordsArray = [];
var meshTexBuffer, meshNormalBuffer;

var sTheta_tail = 0;
var sTheta_side = 0;
var sTheta_side2 = 0;

var animationStartTime = null;

// Fish part offsets (in vertices)
var frontStart = 0;
var frontVertices = 15;
var backStart = 15;
var backVertices = 15;
var bodySideStart = 30;
var bodySideVertices = 42;
var tailFrontStart = 72;
var tailFrontVertices = 9;
var tailBackStart = 81;
var tailBackVertices = 9;
var tailSideStart = 90;
var tailSideVertices = 30;
var pectoralStart = 120;
var pectoralVertices = 6;

var va = vec4(0.0, 0.0, -1.0,1);
var vb = vec4(0.0, 0.942809, 0.333333, 1);
var vc = vec4(-0.816497, -0.471405, 0.333333, 1);
var vd = vec4(0.816497, -0.471405, 0.333333,1);

var near = -10;
var far = 10;
var radius = 1.5;
var theta = Math.PI / 4.0;
var phi = 0.0;
var dr = 5.0 * Math.PI/180.0;

var left = -3.0;
var right = 3.0;
var top = 3.0;
var bottom = -3.0;

var modelViewMatrix, projectionMatrix;
var modelViewMatrixLoc, projectionMatrixLoc;

var eye;
var at = vec3(0.0, 0.0, 0.0);
var up = vec3(0.0, 1.0, 0.0);

var vBack = -0.1;
var vFront = 0.1;
var vTail = -0.15;
var zFront = 0.05;
var zBack = -0.05;
var tailTip = -0.3;

var isAnimated = false;

var fishPoints = new Float32Array([
    // numbers help keep count of vertices and match them to initialsIndex array
    //body, front
    // x,    y,    z
     vFront, 0.1,    zFront, //0
     0.2,    0.0,    0.0,
     vFront,-0.1,    zFront, //2
     vBack, -0.1,    zFront,
     vTail,-0.05,    zFront, //4
     vTail, 0.05,    zFront,
     vBack,  0.1,    zFront, //6

     //body, back
     vFront, 0.1,    zBack, 
     0.2,    0.0,    0.0, //8
     vFront,-0.1,    zBack, 
     vBack, -0.1,    zBack, //10
     vTail,-0.05,    zBack, 
     vTail, 0.05,    zBack, //12
     vBack,  0.1,    zBack,  

     //TAIL
     //tail, front
     tailTip,  0.2,  0.0, //14
     vTail,    0.05, zFront,
    -0.2,      0.0,  zFront, //16
     vTail,   -0.05, zFront,
     tailTip, -0.2,  0.0, //18

     //tail, back
     tailTip,  0.2,  0.0, 
     vTail,    0.05, zBack, //20
    -0.2,      0.0,  zBack, 
     vTail,   -0.05, zBack, //22
     tailTip, -0.2,  0.0,

     //PECTORAL FINS
     0.1,  0.0,  zFront, //24
    -0.1,  0.0,  zFront,
     0.0, -0.2,  0.3, //26

     0.1,  0.0,  zBack,
    -0.1,  0.0,  zBack, //28
     0.0, -0.2, -0.3
])

var fishColors = new Float32Array([ 
    0.937, 0.561, 0.349, 1.0, //0
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //2
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //4
    0.937, 0.561, 0.349, 1.0, 
    0.937, 0.561, 0.349, 1.0, //6
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //8
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //10
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //12
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //14
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //16
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //18
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //20
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //22
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //24
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //26
    0.937, 0.561, 0.349, 1.0,
    0.937, 0.561, 0.349, 1.0, //28
    0.937, 0.561, 0.349, 1.0
])

var fishIndex = new Uint16Array([
    //Front
    0, 1, 2, //0
    0, 2, 3,
    0, 3, 6, //2
    3, 4, 6,
    4, 5, 6, //4

    //Back
    7, 8, 9,
    7, 9, 10, //6
    7, 10, 13,
    10, 11, 13, //8
    11, 12, 13,

    //Body side
    0, 1, 7, //10
    1, 7, 8,
    1, 2, 8, //12
    2, 8, 9,
    2, 3, 9, //14
    3, 9, 10,
    3, 4, 10, //16
    4, 10, 11,
    4, 5, 11, //18
    5, 11, 12,
    5, 6, 12, //20
    6, 12, 13,
    6, 0, 7, //22
    0, 7, 13,

    //Tail front
    14, 15, 16, //24
    15, 16, 17,
    16, 17, 18, //26
    
    //Tail back
    19, 20, 21,
    20, 21, 22, //28
    21, 22, 23,

    //tail, side
    14, 15, 19, //30
    15, 19, 20,
    15, 17, 20, //32
    17, 20, 22,
    17, 18, 22, //34
    18, 22, 23,
    18, 16, 23, //46
    16, 23, 21,
    16, 14, 21, //38
    14, 19, 21,

    //pectoral fins
    24, 25, 26, //40
    27, 28, 29
])

//Get lengths as a value
var fishIndex_length = fishIndex.length;
var fishColors_length = fishColors.length;

// Compute the inverse of a mat3 (for the normal matrix)
function inverse3(m) {
    var a00=m[0][0], a01=m[0][1], a02=m[0][2];
    var a10=m[1][0], a11=m[1][1], a12=m[1][2];
    var a20=m[2][0], a21=m[2][1], a22=m[2][2];
    var det = a00*(a11*a22-a12*a21) - a01*(a10*a22-a12*a20) + a02*(a10*a21-a11*a20);
    if (Math.abs(det) < 1e-10) return mat3(); // fallback
    var inv = 1.0 / det;
    return mat3(
         (a11*a22-a12*a21)*inv, -(a01*a22-a02*a21)*inv,  (a01*a12-a02*a11)*inv,
        -(a10*a22-a12*a20)*inv,  (a00*a22-a02*a20)*inv, -(a00*a12-a02*a10)*inv,
         (a10*a21-a11*a20)*inv, -(a00*a21-a01*a20)*inv,  (a00*a11-a01*a10)*inv
    );
}

init();

function buildFish() {
    fishPositionsArray = [];
    fishNormalsArray = [];

    for (var i = 0; i < fishIndex.length; i += 3) {
        var ia = fishIndex[i] * 3;
        var ib = fishIndex[i + 1] * 3;
        var ic = fishIndex[i + 2] * 3;

        var a = vec4(fishPoints[ia], fishPoints[ia+1], fishPoints[ia+2], 1.0);
        var b = vec4(fishPoints[ib], fishPoints[ib+1], fishPoints[ib+2], 1.0);
        var c = vec4(fishPoints[ic], fishPoints[ic+1], fishPoints[ic+2], 1.0);

        fishPositionsArray.push(a, b, c);

        var normal = normalize(cross(
            subtract(vec3(b), vec3(a)),
            subtract(vec3(c), vec3(a))
        ));

        fishNormalsArray.push(normal, normal, normal);
    }

    findex = fishPositionsArray.length;
}

function buildMesh(nRows = 16, nCols = 16) {
    meshPositionsArray = [];
    meshNormalsArray = [];
    meshTexCoordsArray = [];

    var data = [];
    for (var i = 0; i < nRows; ++i) {
        data.push([]);
        var x = i;

        for (var j = 0; j < nCols; ++j) {
            var y = Math.PI * (4 * i / nRows - 2.0);
            var r = Math.sqrt(x*x + y*y);
            data[i][j] = r ? Math.cos(r) / r : 1.0;
        }
    }

    var yOffset = -0.35;
    var scale = 1.5;

    for (var i = 0; i < nRows - 1; i++) {
        for (var j = 0; j < nCols - 1; j++) {
            var x0 = scale * (2 * i / (nRows - 1) - 1);
            var x1 = scale * (2 * (i + 1) / (nRows - 1) - 1);
            var z0 = scale * (2 * j / (nCols - 1) - 1);
            var z1 = scale * (2 * (j + 1) / (nCols - 1) - 1);

            var v0 = vec4(x0, data[i][j] + yOffset, z0, 1.0);
            var v1 = vec4(x1, data[i+1][j] + yOffset, z0, 1.0);
            var v2 = vec4(x1, data[i+1][j+1] + yOffset, z1, 1.0);
            var v3 = vec4(x0, data[i][j+1] + yOffset, z1, 1.0);

            meshPositionsArray.push(v0, v1, v2, v0, v2, v3);

            // UV coords scaled 3x for texture tiling
            var u0 = 3.0 * i / (nRows - 1);
            var u1 = 3.0 * (i + 1) / (nRows - 1);
            var t0 = 3.0 * j / (nCols - 1);
            var t1 = 3.0 * (j + 1) / (nCols - 1);

            meshTexCoordsArray.push(
                vec2(u0, t0), vec2(u1, t0), vec2(u1, t1),
                vec2(u0, t0), vec2(u1, t1), vec2(u0, t1)
            );

            var n1 = normalize(cross(
                subtract(vec3(v1), vec3(v0)),
                subtract(vec3(v2), vec3(v0))
            ));
            var n2 = normalize(cross(
                subtract(vec3(v2), vec3(v0)),
                subtract(vec3(v3), vec3(v0))
            ));

            meshNormalsArray.push(n1, n1, n1, n2, n2, n2);
        }
    }
}

function init() {
        canvas = document.getElementById("gl-canvas");

    gl = canvas.getContext('webgl2');
    if (!gl) alert("WebGL 2.0 isn't available");


    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.28, 0.47, 0.88, 1.0);

    gl.enable(gl.DEPTH_TEST);

    //
    //  Load shaders and initialize attribute buffers
    //
    program = initShaders(gl, "vertex-shader", "fragment-shader");
    gl.useProgram(program);

    findex = 0;
    fishPositionsArray = [];
    fishNormalsArray = [];

    meshIndex = 0;
    meshPositionsArray = [];
    meshNormalsArray = [];

    buildFish();
    buildMesh(20, 20);

    fishVBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, fishVBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(fishPositionsArray), gl.STATIC_DRAW);

    meshVBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, meshVBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(meshPositionsArray), gl.STATIC_DRAW);

    // Mesh normal buffer
    meshNormalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, meshNormalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(meshNormalsArray), gl.STATIC_DRAW);

    // Mesh UV buffer
    meshTexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, meshTexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(meshTexCoordsArray), gl.STATIC_DRAW);

    positionLoc = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(positionLoc);

    flatColorLoc = gl.getUniformLocation(program, "uFlatColor");
    uTailAngle = gl.getUniformLocation(program, "uTailAngle");
    uSideAngle = gl.getUniformLocation(program, "uSideAngle");
    uRotate_tail = gl.getUniformLocation(program, "uRotate_tail");
    uRotate_side = gl.getUniformLocation(program, "uRotate_side");
    uRotate_side2 = gl.getUniformLocation(program, "uRotate_side2");
    uFishYTranslation = gl.getUniformLocation(program, "uFishYTranslation");

    modelViewMatrixLoc = gl.getUniformLocation(program, "uModelViewMatrix");
    projectionMatrixLoc = gl.getUniformLocation(program, "uProjectionMatrix");

    // ---- Texture shader program ----
    texProgram = initShaders(gl, "texture-vertex-shader", "texture-fragment-shader");
    texPositionLoc  = gl.getAttribLocation(texProgram, "aPosition");
    texNormalLoc    = gl.getAttribLocation(texProgram, "aNormal");
    texCoordLoc     = gl.getAttribLocation(texProgram, "aTexCoord");
    texModelViewLoc = gl.getUniformLocation(texProgram, "uModelViewMatrix");
    texProjectionLoc= gl.getUniformLocation(texProgram, "uProjectionMatrix");
    texNormalMatLoc = gl.getUniformLocation(texProgram, "uNormalMatrix");
    texLightPosLoc  = gl.getUniformLocation(texProgram, "uLightPos");
    texAmbientLoc   = gl.getUniformLocation(texProgram, "uAmbient");
    texDiffuseLoc   = gl.getUniformLocation(texProgram, "uDiffuse");
    texSpecularLoc  = gl.getUniformLocation(texProgram, "uSpecular");
    texShininessLoc = gl.getUniformLocation(texProgram, "uShininess");

    // Load sand texture
    sandTexture = gl.createTexture();
    var img = new Image();
    img.onload = function() {
        gl.bindTexture(gl.TEXTURE_2D, sandTexture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    };
    img.src = "sand_texture.jpg";
    
    gl.uniform4fv(flatColorLoc, fishFlatColor);

    //MY ROTATION'S KINDA BROKEN
    document.getElementById("RotateTail").onpointermove = function(event) {
        sTheta_tail = -( Math.PI/180 * event.target.value);  // Negate for counterclockwise rotation to left
        render();
    };
    document.getElementById("RotateSide").onpointermove = function(event) {
        sTheta_side = -( Math.PI/270 * event.target.value);  // Negate for counterclockwise rotation to left
        sTheta_side2 = -( Math.PI/270 * event.target.value);
        render();
    };
    
    document.getElementById("Animate").onclick = function(){
        isAnimated = true;
        animationStartTime = performance.now();
    }

    /*
    document.getElementById("Button1").onclick = function(){near  *= 1.1; far *= 1.1;};
    document.getElementById("Button2").onclick = function(){near  *= 0.9; far *= 0.9;};
    document.getElementById("Button3").onclick = function(){radius *= 2.0;};
    document.getElementById("Button4").onclick = function(){radius *= 0.5;}; */
    document.getElementById("Button5").onclick = function(){theta += dr;};
    document.getElementById("Button6").onclick = function(){theta -= dr;};
    document.getElementById("Button7").onclick = function(){phi += dr;};
    document.getElementById("Button8").onclick = function(){phi -= dr;};
    document.getElementById("Button9").onclick = function(){left  *= 0.9; right *= 0.9;};
    document.getElementById("Button10").onclick = function(){left *= 1.1; right *= 1.1;};
    document.getElementById("Button11").onclick = function(){top  *= 0.9; bottom *= 0.9;};
    document.getElementById("Button12").onclick = function(){top *= 1.1; bottom *= 1.1;};
        
    document.getElementById("thetaSlider").onpointermove = function(event) {
        theta += (event.target.value * Math.PI/180.0);
    }

    document.getElementById("phiSlider").onpointermove = function(event) {
        phi += (event.target.value * Math.PI/180.0);
    }

    if (true) {
        audio.play();
    }

    render();
}


function render() {

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    eye = vec3(radius*Math.sin(theta)*Math.cos(phi),
               radius*Math.sin(theta)*Math.sin(phi), 
               radius*Math.cos(theta));

    modelViewMatrix = lookAt(eye, at , up);
    projectionMatrix = ortho(left, right, bottom, top, near, far);

    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(modelViewMatrix));
    gl.uniformMatrix4fv(projectionMatrixLoc, false, flatten(projectionMatrix));

    //MESH - draw with texture shader
    gl.useProgram(texProgram);

    // Compute normal matrix = transpose(inverse(MV)) as mat3
    var mv3 = mat3(
        modelViewMatrix[0][0], modelViewMatrix[0][1], modelViewMatrix[0][2],
        modelViewMatrix[1][0], modelViewMatrix[1][1], modelViewMatrix[1][2],
        modelViewMatrix[2][0], modelViewMatrix[2][1], modelViewMatrix[2][2]
    );
    var normalMatrix = transpose(inverse3(mv3));

    gl.uniformMatrix4fv(texModelViewLoc,  false, flatten(modelViewMatrix));
    gl.uniformMatrix4fv(texProjectionLoc, false, flatten(projectionMatrix));
    gl.uniformMatrix3fv(texNormalMatLoc,  false, flatten(normalMatrix));

    // Phong lighting params for sand
    gl.uniform3fv(texLightPosLoc,  flatten(vec3(2.0, 4.0, 2.0)));
    gl.uniform3fv(texAmbientLoc,   flatten(vec3(0.35, 0.30, 0.20)));
    gl.uniform3fv(texDiffuseLoc,   flatten(vec3(0.85, 0.80, 0.65)));
    gl.uniform3fv(texSpecularLoc,  flatten(vec3(0.15, 0.12, 0.08)));
    gl.uniform1f(texShininessLoc,  12.0);

    // Positions
    gl.bindBuffer(gl.ARRAY_BUFFER, meshVBuffer);
    gl.vertexAttribPointer(texPositionLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(texPositionLoc);

    // Normals
    gl.bindBuffer(gl.ARRAY_BUFFER, meshNormalBuffer);
    gl.vertexAttribPointer(texNormalLoc, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(texNormalLoc);

    // UV coords
    gl.bindBuffer(gl.ARRAY_BUFFER, meshTexBuffer);
    gl.vertexAttribPointer(texCoordLoc, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(texCoordLoc);

    // Bind sand texture
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sandTexture);
    gl.uniform1i(gl.getUniformLocation(texProgram, "uTexture"), 0);

    gl.drawArrays(gl.TRIANGLES, 0, meshPositionsArray.length);

    // Switch back to flat-color program for the fish
    gl.useProgram(program);
    gl.disableVertexAttribArray(texNormalLoc);
    gl.disableVertexAttribArray(texCoordLoc);
    gl.enableVertexAttribArray(positionLoc);

    gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(modelViewMatrix));
    gl.uniformMatrix4fv(projectionMatrixLoc, false, flatten(projectionMatrix));

    gl.uniform1f(uTailAngle, sTheta_tail);
    gl.uniform1f(uSideAngle, sTheta_side);
    gl.uniform1i(uRotate_tail, sTheta_tail !== 0 ? 1 : 0);
    gl.uniform1i(uRotate_side, sTheta_side !== 0 ? 1 : 0);
    gl.uniform1i(uRotate_side2, sTheta_side !== 0 ? 1 : 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, fishVBuffer);
    gl.vertexAttribPointer(positionLoc, 4, gl.FLOAT, false, 0, 0);

    gl.uniform4fv(flatColorLoc, fishFlatColor);

    if (isAnimated) {
        var elapsedTime = (performance.now() - animationStartTime) * 0.001;
        var fishYOffset = Math.min(elapsedTime * 1.0, 2.0);
        gl.uniform1f(uFishYTranslation, fishYOffset);
        var finFlap = Math.sin(elapsedTime * 4.0) * 0.5;
        
        var animatedSideAngle = sTheta_side + finFlap;
        var animatedSide2Angle = sTheta_side2 + finFlap;
        gl.uniform1f(uSideAngle, animatedSideAngle);
        gl.uniform1i(uRotate_side, animatedSideAngle !== 0 ? 1 : 0);
        gl.uniform1i(uRotate_side2, animatedSide2Angle !== 0 ? 1 : 0);
    } else {
        gl.uniform1f(uFishYTranslation, 0.0);
    }

    // Draw fish parts separately
    gl.uniform1i(uRotate_side2, 0);
    gl.uniform1i(uRotate_side, 0);
    gl.uniform1i(uRotate_tail, 0);
    gl.drawArrays(gl.TRIANGLES, frontStart, frontVertices);
    gl.drawArrays(gl.TRIANGLES, backStart, backVertices);
    gl.drawArrays(gl.TRIANGLES, bodySideStart, bodySideVertices);

    gl.uniform1i(uRotate_side2, 0);
    gl.uniform1i(uRotate_side, 0);
    gl.uniform1i(uRotate_tail, 1);
    gl.uniform1f(uTailAngle, sTheta_tail);
    gl.drawArrays(gl.TRIANGLES, tailFrontStart, tailFrontVertices);
    gl.drawArrays(gl.TRIANGLES, tailBackStart, tailBackVertices);
    gl.drawArrays(gl.TRIANGLES, tailSideStart, tailSideVertices);

    // Pectoral fins - use current rotation angles (manual + animation)
    var currentSideAngle = isAnimated ? (sTheta_side + Math.sin((performance.now() - animationStartTime) * 0.001 * 4.0) * 0.5) : sTheta_side;
    var currentSide2Angle = isAnimated ? (sTheta_side2 + Math.sin((performance.now() - animationStartTime) * 0.001 * 4.0) * 0.5) : sTheta_side2;

    gl.uniform1f(uSideAngle, currentSideAngle);
    gl.uniform1i(uRotate_side2, 0);
    gl.uniform1i(uRotate_side, currentSideAngle !== 0 ? 1 : 0);
    gl.uniform1i(uRotate_tail, 0);
    gl.drawArrays(gl.TRIANGLES, pectoralStart, 3);

    gl.uniform1f(uSideAngle, currentSide2Angle);
    gl.uniform1i(uRotate_side2, currentSide2Angle !== 0 ? 1 : 0);
    gl.uniform1i(uRotate_side, 0);
    gl.uniform1i(uRotate_tail, 0);
    gl.drawArrays(gl.TRIANGLES, (pectoralStart+3), 3);

    requestAnimationFrame(render);
}

}

fishScene();