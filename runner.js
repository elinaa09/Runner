let canvas = document.getElementById("gameCanvas");
let context = canvas.getContext("2d");
let sound = localStorage.getItem('sound') || 'on';

canvas.width = 1600;
canvas.height = 800;

let startButton = document.getElementById("startButton");
let started = false;

let run1 = new Image();
let run2 = new Image();
let run3 = new Image();
let jumpImage = new Image();

run1.src = "assets/run1.png";
run2.src = "assets/run2.png";
run3.src = "assets/run3.png";
jumpImage.src = "assets/jump.png";

let bgImage = new Image();
bgImage.src = "assets/bg.jpeg";

let fishImg = new Image();
fishImg.src = "assets/fish.png";

let runImage = [run1, run2, run3];

let groundY = canvas.height *0.7;

let playerX = 100;
let playerY = groundY;
let playerWidth=100;
let playerHeight= canvas.height * 0.2;
let playerSpeedY=0;
let isjumping= false;


let jumpHeight = 13;
let currentRunFrame = 0;
let runFrameTimer = 0;
let runFrameInterval = 18;

let gravity = 0.3;

let difficulty = localStorage.getItem('difficulty') || 'normal';

let velocityX = -8;
let spawnTime = 1000;

if (difficulty === 'hard') {
  velocityX = -13;
  spawnTime = 700;
}


let obstacleArray = [];

let obstacleHeight = canvas.height * 0.15;
let obstacle1Width = obstacleHeight ;
let obstacle2Width = obstacleHeight;
let obstacle3Width = obstacleHeight;


let obstacleX = canvas.width;
let obstacleY = groundY + playerHeight - obstacleHeight;


obstacle1Img = new Image();
obstacle1Img.src = "assets/obstacle1.png";

obstacle2Img = new Image();
obstacle2Img.src = "assets/obstacle2.png";

obstacle3Img = new Image();
obstacle3Img.src = "assets/glob3.png";

let fishArray = [];
let fishSize = canvas.height * 0.07;
let fishsCollected = 0;

    let gameOver = false;
    let score = 0;

    // draw a picture, or a white box if the picture file is missing, doesnt work without it for somwreason so dont remove ittt 
function drawPicture(img, x, y, w, h) {
  if (img.complete && img.naturalWidth > 0) {
    context.drawImage(img, x, y, w, h);
  } else {
    context.fillStyle = "white";
    context.fillRect(x, y, w, h);
  }
}

    startButton.addEventListener("click", () => {
       started = true;
       startButton.style.display = "none"; 
        document.getElementById("bgMusic").play().catch(() => {});
    });

document.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
   event.preventDefault();

   if (!started){
    return;
   }

   if (gameOver) {
      location.reload();
      return;
    }

    if (!isjumping) {
    playerSpeedY = -jumpHeight;
    isjumping = true;
    if (sound === 'on') {
      document.getElementById("jumpSound").play().catch(() => {});
    }
  }
}
});

function spawnObstacle() {
  if (!started || gameOver) {
    return;
  }


  let obstacle = {
        img : null,
        x : obstacleX,
        y : obstacleY,
        width : null,
        height: obstacleHeight
    }

    let placeobstacleChance = Math.random(); 

    if (placeobstacleChance > .90) { 
        obstacle.img = obstacle3Img;
        obstacle.width = obstacle3Width;
        obstacleArray.push(obstacle);
    }
    else if (placeobstacleChance > .70) { 
        obstacle.img = obstacle2Img;
        obstacle.width = obstacle2Width;
        obstacleArray.push(obstacle);
    }
    else if (placeobstacleChance > .50) {
        obstacle.img = obstacle1Img;
        obstacle.width = obstacle1Width;
        obstacleArray.push(obstacle);
    }

    if (obstacleArray.length > 5) {
        obstacleArray.shift(); //removes the first element from the array so that the array doesn't constantly grow
    }
}

function spawnfish() {
  if (!started || gameOver) {
    return;
  }

  let fish = {
    x: canvas.width,
    y: groundY + playerHeight - fishSize - Math.random() * 130,
    width: fishSize,
    height: fishSize
  }
  fishArray.push(fish);
}


function detectCollision(a, b) {
    return a.x < b.x + b.width &&   
           a.x + a.width > b.x &&   
           a.y < b.y + b.height &&  
           a.y + a.height > b.y;    
}

function update() {
    requestAnimationFrame(update);
    if (gameOver) {
        return;
      }

    if (bgImage.complete && bgImage.naturalWidth > 0) {
      context.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
}

    if (!started) {
    context.drawImage(run1, playerX, playerY, playerWidth, playerHeight);
    return;
  }

  playerSpeedY = playerSpeedY + gravity;
  playerY = playerY + playerSpeedY;

    if (playerY > groundY) {
      playerY = groundY;
      playerSpeedY = 0;
      isjumping = false;
    }



let playerImg;
if (isjumping) {
  playerImg = jumpImage;
} else {
  runFrameTimer = runFrameTimer + 1;
  if (runFrameTimer >= runFrameInterval) {
    runFrameTimer = 0;
    currentRunFrame = (currentRunFrame + 1) % 3;
  }     
  playerImg = runImage[currentRunFrame];
}
context.drawImage(playerImg, playerX, playerY, playerWidth, playerHeight);

let player = { x: playerX, y: playerY, width: playerWidth, height: playerHeight };



for (let i = fishArray.length - 1; i >= 0; i--) {
  let flake = fishArray[i];
  flake.x += velocityX;
  drawPicture(fishImg, flake.x, flake.y, flake.width, flake.height);

if (detectCollision(player, flake)) {
    fishArray.splice(i, 1);
    score = score + 1;
} else if (flake.x + flake.width < 0) {
    fishArray.splice(i, 1);
  }
}





for (let i =0; i < obstacleArray.length; i++) {
  let obstacle = obstacleArray[i];
      obstacle.x += velocityX;
      context.drawImage(obstacle.img, obstacle.x, obstacle.y, obstacle.width, obstacle.height)


  if (detectCollision(player, obstacle)) {
    gameOver = true;
    context.fillStyle = "black";
    context.font = "40px sans-serif";
    context.fillText("Game Over", canvas.width / 2 - 200, canvas.height / 3);
  }
}


      let best = localStorage.getItem('highScore') || 0;
      if (score > best) {
        localStorage.setItem('highScore', score);
      }

      context.fillStyle = "black";
      context.font = "20px sans-serif";
      context.fillText("Score: " + score, 10, 30);
      context.fillText("High Score: " + best, 10, 60);
    }
  
requestAnimationFrame(update);
setInterval(spawnObstacle, spawnTime);
setInterval(spawnfish, 1500);

document.getElementById('hamburger').addEventListener('click', () => {
let menu = document.getElementById('sideMenu')
if (menu.style.display === 'block'){
  menu.style.display = 'none'
}
else {
  menu.style.display = 'block'
}
})

