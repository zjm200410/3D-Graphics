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

5. Challenges:
The biggest challenge is I do not start this project early enough. I only have 5 days to finish this project, and now is 4:30 AM EST I am still on the README. I didn't work perfectly on some of the functions. Next time in CS 4732 I should start one week earlier.
The second challenge is choosing the right number of the objects' scale, and position, it took me some time to just get it about perfect in my view.
The third challenge is when I first rendering the skybox, it didn't show on the screen, I took some time to figure out how to render the picture.
The fourth challenge is reflection and refraction. Since I can't render my skybox to the car and the bunny, I used the six colored cube in the example code to perform instead.

6. Group Members:
This project is 100% by me.

7. AI use:
AI helps me check whether I fully met the assignment requirements and helps me revise some of the comments, fixing spelling mistakes in comments, and README.
AI ​​also taught me how to convert the screenshot I took from the web to the file that can be used as a skybox. It suggested me to upload the picture to GitHub and download in http form. That solves the problem.

8. External References:
All my references are from the previous class example code. I used many of the codes directly from the code given in class.
The skybox picture is from: https://www.adlerplanetarium.org/blog/have-you-ever-really-seen-the-stars/
My GitHub to the skybox picture: https://raw.githubusercontent.com/zjm200410/CS-4731/main/StarSky.png 
