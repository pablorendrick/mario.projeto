const GAME_SPEED = 1.0;
const RUN_SPEED = 3.5;
const TERMINAL_V = 10.0;
const WORLD_SIZE = 2400;
const KEY_UP = 38;
const KEY_SPACE = 32;
const KEY_LEFT = 37;
const KEY_RIGHT = 39;
const KEY_DOWN = 40;
const KEY_A = 65;
const KEY_D = 68;
const KEY_W = 87;
const KEY_S = 83;
const OBJ_ABOVE = 1;
const OBJ_BELOW = 2;
const OBJ_LEFT = 3;
const OBJ_RIGHT = 4;
const GROUNDED_TIMER = 500;
const BOUNCE_FACTOR = 2;
const MOTION_LEFT = 0;
const MOTION_RIGHT = 1;

var GRAPHICS = {};
var AUDIO = {};

var update_interval;
var posX, posY = 200;
var current_speed = 3.0;
var jump_height = 20.0;
var vertialV = 1.0;
var bOnSurface = true;
var bCanJump = true;
var bAttemptingToWarp = false;
var stage, mario, coin_counter, stats_pane_coin, debug;
var keysDown = [];
var collidables = [];
var elevators = [];
var coins = [];
var hitables = [];
var coinboxes = [];
var mushroomboxes = [];
var warppipes = [];
var mushrooms = [];
var theta = 0;
var hoizontal_motion_direction = MOTION_RIGHT;
var collideCount = 0;

var timeLeft = 500;   // ⏳ TEMPO INICIAL
var timerInterval;     // interval do tempo


// =========================
// ⏳ FUNÇÃO DO TEMPO
// =========================
function startTimer() {
    // cria elemento do tempo se não existir
    if (!document.getElementById("timer_display")) {
        let t = document.createElement("div");
        t.id = "timer_display";
        t.style.position = "absolute";
        t.style.top = "10px";
        t.style.right = "20px";
        t.style.fontSize = "32px";
        t.style.color = "white";
        t.style.fontFamily = "Arial";
        t.style.zIndex = "99999";
        t.innerHTML = "TIME: 500";
        document.body.appendChild(t);
    }

    timerInterval = setInterval(function () {
        timeLeft--;

        document.getElementById("timer_display").innerHTML = "TIME: " + timeLeft;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            clearTimeout(update_interval);

            AUDIO.died();
            AUDIO.overworld().pause();

            setTimeout(() => {
                window.location.reload();
            }, 2000);
        }
    }, 1000);
}


// =========================
// ATUALIZAÇÃO DO JOGO
// =========================
function update() {

    if (!bOnSurface) {
        posY += vertialV / 2.0;
    }
    vertialV = vertialV + 1.0;
    if (vertialV > TERMINAL_V) vertialV = TERMINAL_V;

    if (bOnSurface && keysDown.length === 0) {
        vertialV = 0.0;
        setSprite(mario, hoizontal_motion_direction === MOTION_RIGHT ? GRAPHICS.standing_right : GRAPHICS.standing_left);
    }

    bAttemptingToWarp = !(keysDown.indexOf(KEY_DOWN) < 0 && keysDown.indexOf(KEY_S) < 0);

    if (!bAttemptingToWarp && mario.offsetTop > stage.offsetHeight) {
        clearTimeout(update_interval);
        AUDIO.died();
        AUDIO.overworld().pause();
        setTimeout(function () {
            window.location.reload();
        }, 3000 / GAME_SPEED);
        return true;
    }

    // movimento
    for (key in keysDown) {
        switch (keysDown[key]) {

            case KEY_RIGHT:
            case KEY_D:
                posX += current_speed;
                if (stage.scrollLeft < WORLD_SIZE)
                    stage.scrollLeft = mario.offsetLeft - stage.offsetWidth / 2 + mario.offsetWidth / 2;
                if (bOnSurface)
                    setSprite(mario, GRAPHICS.running_right);
                hoizontal_motion_direction = MOTION_RIGHT;
                break;

            case KEY_UP:
            case KEY_SPACE:
            case KEY_W:
                if (bOnSurface && bCanJump) {
                    bCanJump = false;
                    AUDIO.jump();
                    setTimeout(() => { bCanJump = true; }, GROUNDED_TIMER);
                    vertialV = -jump_height;
                    posY -= jump_height;
                    bOnSurface = false;
                    setSprite(mario, hoizontal_motion_direction === MOTION_RIGHT ? GRAPHICS.jumping_right : GRAPHICS.jumping_left);
                }
                break;

            case KEY_LEFT:
            case KEY_A:
                if (bOnSurface)
                    setSprite(mario, GRAPHICS.running_left);
                posX -= current_speed;
                stage.scrollLeft = mario.offsetLeft - stage.offsetWidth / 2 + mario.offsetWidth / 2;
                hoizontal_motion_direction = MOTION_LEFT;
                break;

            case KEY_DOWN:
            case KEY_S:
                if (bOnSurface)
                    bAttemptingToWarp = true;
                break;
        }
    }

    theta++;
    for (e in elevators) {
        let _ePos = 95 + 450 * Math.sin(theta / 250);
        elevators[e].style.top = _ePos + "px";
    }

    // colisões
    collisionAdjust();

    mario.style.left = posX + "px";
    mario.style.top = posY + "px";

    // 🔥🔥🔥 COMANDO FINAL: DETECTA SE O MARIO ESTÁ ENTRANDO NO CANO
    // percorre todos os canos registrados em warppipes
    for (let i = 0; i < warppipes.length; i++) {
        isWarpPipe(warppipes[i]);
    }
}


    for (key in keysDown) {
        switch (keysDown[key]) {
            case KEY_RIGHT:
            case KEY_D:
                posX += current_speed;
                if (stage.scrollLeft < WORLD_SIZE)
                    stage.scrollLeft = mario.offsetLeft - stage.offsetWidth / 2 + mario.offsetWidth / 2;
                if (bOnSurface)
                    setSprite(mario, GRAPHICS.running_right);
                hoizontal_motion_direction = MOTION_RIGHT;
                break;

            case KEY_UP:
            case KEY_SPACE:
            case KEY_W:
                if (bOnSurface && bCanJump) {
                    bCanJump = false;
                    AUDIO.jump();
                    setTimeout(() => { bCanJump = true; }, GROUNDED_TIMER);
                    vertialV = -jump_height;
                    posY -= jump_height;
                    bOnSurface = false;
                    setSprite(mario, hoizontal_motion_direction === MOTION_RIGHT ? GRAPHICS.jumping_right : GRAPHICS.jumping_left);
                }
                break;

            case KEY_LEFT:
            case KEY_A:
                if (bOnSurface)
                    setSprite(mario, GRAPHICS.running_left);
                posX -= current_speed;
                stage.scrollLeft = mario.offsetLeft - stage.offsetWidth / 2 + mario.offsetWidth / 2;
                hoizontal_motion_direction = MOTION_LEFT;
                break;

            case KEY_DOWN:
            case KEY_S:
                if (bOnSurface)
                    bAttemptingToWarp = true;
                break;
        }
    }

    theta++;
    for (e in elevators) {
        let _ePos = 95 + 450 * Math.sin(theta / 250);
        elevators[e].style.top = _ePos + "px";
    }

    collisionAdjust();

    mario.style.left = posX + "px";
    mario.style.top = posY + "px";






