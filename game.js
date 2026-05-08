const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 400;
canvas.height = 600;

const WIDTH = canvas.width;
const HEIGHT = canvas.height;



// ======================
// IMAGE LOAD
// ======================

function load(src){
    const img = new Image();
    img.src = "img/" + src;
    return img;
}

const playerImg = load("player1.png");
const enemyImg = load("enemy.png");
const bossImg = load("boss1.png");




// ======================
// PLAYER
// ======================

const player = {
    x:180,
    y:500,
    w:40,
    h:40,
    hp:5
};




// ======================
// GAME STATE
// ======================

let bullets = [];
let enemies = [];

let boss = {
    active:false,
    x:120,
    y:-120,
    w:140,
    h:140,
    hp:50
};

let score = 0;

let lastShot = 0;





// ======================
// JOYSTICK
// ======================

let joyActive = false;

const joyBase = {
    x:80,
    y:520,
    r:50
};

const joyStick = {
    x:80,
    y:520,
    r:25
};

let joyDX = 0;





// ======================
// TOUCH
// ======================

canvas.addEventListener("touchstart", touchHandler);
canvas.addEventListener("touchmove", touchHandler);

canvas.addEventListener("touchend", ()=>{
    joyActive = false;
    joyDX = 0;

    joyStick.x = joyBase.x;
    joyStick.y = joyBase.y;
});



function touchHandler(e){

    e.preventDefault();

    const rect = canvas.getBoundingClientRect();

    for(let t of e.touches){

        const x = t.clientX - rect.left;
        const y = t.clientY - rect.top;

        // JOYSTICK
        if(distance(x,y,joyBase.x,joyBase.y) < 120){

            joyActive = true;

            joyStick.x = x;
            joyStick.y = y;

            joyDX = x - joyBase.x;
        }
    }
}





// ======================
// HELPERS
// ======================

function distance(x1,y1,x2,y2){
    return Math.hypot(x2-x1,y2-y1);
}





// ======================
// SHOOT
// ======================

function shoot(){

    bullets.push({
        x:player.x + 16,
        y:player.y,
        vy:-10
    });
}





// ======================
// SPAWN
// ======================

function spawnEnemy(){

    enemies.push({
        x:Math.random() * 360,
        y:-40,
        w:40,
        h:40,
        vy:2
    });
}





// ======================
// BOSS
// ======================

function spawnBoss(){

    boss.active = true;

    boss.x = 120;
    boss.y = -120;
    boss.hp = 50;
}





// ======================
// UPDATE
// ======================

function update(){

    // PLAYER MOVE
    player.x += joyDX * 0.05;

    player.x = Math.max(
        0,
        Math.min(WIDTH-player.w, player.x)
    );



    // AUTO SHOOT
    let now = Date.now();

    if(now - lastShot > 250){

        shoot();

        lastShot = now;
    }



    // ENEMY SPAWN
    if(Math.random() < 0.02 && !boss.active){
        spawnEnemy();
    }



    // BOSS SPAWN
    if(score >= 30 && !boss.active){
        spawnBoss();
    }



    // BULLETS
    for(let b of bullets){
        b.y += b.vy;
    }

    bullets = bullets.filter(b=>b.y>-20);



    // ENEMIES
    for(let e of enemies){

        e.y += e.vy;

        if(hit(player,e)){

            player.hp--;

            e.dead = true;
        }
    }



    // BULLET HIT
    for(let b of bullets){

        // ENEMY
        for(let e of enemies){

            if(hitRect(b,10,10,e)){

                e.dead = true;
                b.dead = true;

                score++;
            }
        }

        // BOSS
        if(boss.active){

            if(hitRect(b,10,10,boss)){

                b.dead = true;

                boss.hp--;

                if(boss.hp <= 0){

                    boss.active = false;

                    score += 100;
                }
            }
        }
    }



    bullets = bullets.filter(b=>!b.dead);

    enemies = enemies.filter(
        e=>!e.dead && e.y < HEIGHT+50
    );



    // BOSS MOVE
    if(boss.active){

        if(boss.y < 30){
            boss.y += 1;
        }
    }
}





// ======================
// COLLISION
// ======================

function hit(a,b){

    return (
        a.x < b.x+b.w &&
        a.x+a.w > b.x &&
        a.y < b.y+b.h &&
        a.y+a.h > b.y
    );
}

function hitRect(b,bw,bh,e){

    return (
        b.x < e.x+e.w &&
        b.x+bw > e.x &&
        b.y < e.y+e.h &&
        b.y+bh > e.y
    );
}





// ======================
// DRAW
// ======================

function draw(){

    ctx.clearRect(0,0,WIDTH,HEIGHT);



    // PLAYER
    ctx.drawImage(
        playerImg,
        player.x,
        player.y,
        player.w,
        player.h
    );



    // ENEMIES
    for(let e of enemies){

        ctx.drawImage(
            enemyImg,
            e.x,
            e.y,
            e.w,
            e.h
        );
    }



    // BULLETS
    ctx.fillStyle = "yellow";

    for(let b of bullets){

        ctx.fillRect(
            b.x,
            b.y,
            6,
            12
        );
    }



    // BOSS
    if(boss.active){

        ctx.drawImage(
            bossImg,
            boss.x,
            boss.y,
            boss.w,
            boss.h
        );



        // HP BAR
        ctx.fillStyle="red";
        ctx.fillRect(100,20,200,10);

        ctx.fillStyle="lime";
        ctx.fillRect(
            100,
            20,
            200 * (boss.hp / 50),
            10
        );
    }



    // UI
    ctx.fillStyle="white";

    ctx.font="24px Arial";

    ctx.fillText("HP: "+player.hp,10,30);

    ctx.fillText("SCORE: "+score,10,60);




    // JOYSTICK
    ctx.globalAlpha = 0.3;

    ctx.beginPath();
    ctx.arc(
        joyBase.x,
        joyBase.y,
        joyBase.r,
        0,
        Math.PI*2
    );
    ctx.fill();

    ctx.beginPath();
    ctx.arc(
        joyStick.x,
        joyStick.y,
        joyStick.r,
        0,
        Math.PI*2
    );
    ctx.fill();

    ctx.globalAlpha = 1;



    // GAME OVER
    if(player.hp <= 0){

        ctx.fillStyle="white";

        ctx.font="40px Arial";

        ctx.fillText(
            "GAME OVER",
            70,
            300
        );
    }
}





// ======================
// LOOP
// ======================

function loop(){

    if(player.hp > 0){
        update();
    }

    draw();

    requestAnimationFrame(loop);
}

loop();