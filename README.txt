CS 4731 Project 2

Name: Junmin Zhang (Jimmy)

1. Introduction:
This is a 3D model, with a roundabout, a lamp, a car and a bunny. The lamp locates at the center of the map, the car is rotating around the lamp along the road, and the bunny is on the car.

2. How each of the above topics are represented:
(1) Complex 3D Models: The scene utilizes models including a streetlamp, a car, a bunny, and a street.

(2) Model Transformations and Animation: The car and the bunny move along a circular path by translating and rotating around the streetlamp. The camera can also be animated to move through the scene.

(3) Point Light with Phong Shading: The scene employs a point light source and utilizes the Phong shading algorithm.

(4) Spotlight: The scene includes a spotlight, with its circular boundary clearly visible on the ground.

(5) Textured Objects: The street model uses texture mapping.

(6) Camera Animation: The camera can move through the scene over time.

(7) Hierarchical Model: The hierarchy consists of three levels:
- Parent: Streetlamp
- Child: Car
- Grandchild: Bunny
The car rotates around the streetlamp, and the bunny moves along with the car.

(8) Projected Shadows: The car and the bunny cast shadows under the illumination of the point light.

(9) Textured Skybox: The scene includes a skybox that uses a starry sky image as its texture.

(10) Reflection and Refraction: The car features reflection effects based on a cube-map environment texture, while the bunny features refraction effects based on the same cube-map environment texture.

(11) Keyboard Controls:
- Press "A": Start or stop the car animation.
- Press "S": Enable or disable projected shadows.
- Press "L": Enable or disable the point light.
- Press "C": Start or stop the camera animation.

3. Extra Features

- Acceleration and deceleration: Press + / = to increase car speed, and press - / _ to decrease car speed.
- Adjustable camera speed: Press ] / } to increase camera speed, and press [ / { to decrease camera speed.
- Adjustable reflectivity : Press R to increase reflection, and press F to decrease reflection strength.
- Adjustable refractivity : Press T to increase refraction, and press G to decrease refraction strength.

4. Instructions
- A: Car animation
- C: Toggle camera animation
- S: Toggle shadows
- L: Toggle point light
- + / =: Increase car speed
- - / _: Decrease car speed
- ] / }: Increase camera speed
- [ / {: Decrease camera speed
- R: Increase reflection strength
- F: Decrease reflection strength
- T: Increase refraction strength
- G: Decrease refraction strength
