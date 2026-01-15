#version 300 es
precision mediump float;
const float PI = 3.1415926535897932384626433832795;

layout(location = 0) in vec3 aPosition;
uniform mat4 uProjection;
uniform float uTime;
uniform mat2x4 modelTransforms;
uniform mat4x4 animationTransforms;
uniform vec4 animationTimeKey;
uniform int animationFlags;

out mat4x4 animationTransformsOut;
mat4 rotation(){
    float rad = modelTransforms[0][3] * PI / 180.0f;
    float c = cos(rad);
    float s = sin(rad);
    return mat4 (
        c, s, 0,0,
        -s,  c, 0, 0,
        0,  0, 1, 0,
        0,  0, 0, 1
    );
}

mat4 scale(){
    return mat4(
        modelTransforms[1][0], 0,  0, 0,
        0, modelTransforms[1][1],  0, 0,
        0,  0,  1, 0,
        0,  0,  0, 1
    );
}

mat4 translate(float x, float y, float z){
    return mat4 (
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        x, y, z, 1
    );
}

void main() {
    float zIndex = modelTransforms[0][2];
    mat4 uModel =
        translate(modelTransforms[0][0], modelTransforms[0][1], zIndex) *
        scale() *
        rotation() *
        translate(modelTransforms[1][2], modelTransforms[1][3], zIndex);
    vec4 modelPosition = uProjection * uModel * vec4(aPosition, 1.0);
    animationTransformsOut = mat4x4(
        1,2,3,4,
        1,2,3,4,
        1,2,3,4,
        1,2,3,4
    );
    gl_Position = modelPosition;
}