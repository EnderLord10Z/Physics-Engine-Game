// Physics Engine Game JavaScript
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const rectangles = []; 

let isDragging = false;
let dragOffset = { x: 0, y: 0 };

// Constants
const gravity = 0.5;
const friction = 0.99; // Friction factor for slowing down movement
const angularDamping = 0.99; // Damping factor for angular velocity
const maxAngularVelocity = 5; // Maximum angular velocity

// Rectangle class
class Rectangle {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.isDragging = false;
        this.velocity = 0; // Linear velocity
        this.rotation = 0; // Rotation angle
        this.rotationalVelocity = 0; // Angular velocity
        this.mass = width * height; // Mass based on area
        this.inertia = (width * height ** 3) / 12; // Moment of inertia for rotation
    }

    draw() { 
        ctx.save(); // Save the current context
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2); // Move to the center of the rectangle
        ctx.rotate(this.rotation); // Rotate the context based on the rectangle's own rotation
        ctx.translate(-this.width / 2, -this.height / 2); // Move back to the original position

        ctx.fillStyle = 'blue'; 
        ctx.fillRect(0, 0, this.width, this.height); // Draw the rectangle at the new position
        ctx.strokeStyle = 'black'; // Set stroke color
        ctx.lineWidth = 2; // Set stroke width
        ctx.strokeRect(0, 0, this.width, this.height); // Draw the border
        ctx.restore(); // Restore the context to its original state
    }

    contains(mx, my) {
        return mx > this.x && mx < this.x + this.width && my > this.y && my < this.y + this.height;
    }
}

// Initialize the game
function init() {
    // Create two rectangles in the middle of the canvas
    rectangles.push(new Rectangle(canvas.width / 2 - 50, canvas.height / 2 - 25, 100, 50));
    rectangles.push(new Rectangle(canvas.width / 2 - 50, canvas.height / 2 + 10, 100, 50));
    requestAnimationFrame(gameLoop);
}

// Mouse event handlers
canvas.addEventListener('mousedown', (e) => {
    const mx = e.clientX - canvas.getBoundingClientRect().left;
    const my = e.clientY - canvas.getBoundingClientRect().top;
    rectangles.forEach(rect => {
        if (rect.contains(mx, my)) {
            rect.isDragging = true;
            isDragging = true;
            dragOffset.x = mx - rect.x;
            dragOffset.y = my - rect.y;
        }
    });
});

canvas.addEventListener('mouseup', () => {
    rectangles.forEach(rect => rect.isDragging = false);
    isDragging = false;
});

canvas.addEventListener('mousemove', (e) => {
    if (isDragging) {
        const mx = e.clientX - canvas.getBoundingClientRect().left;
        const my = e.clientY - canvas.getBoundingClientRect().top;
        rectangles.forEach(rect => {
            if (rect.isDragging) {
                rect.y = my - dragOffset.y; // Set y position directly to mouse position
                rect.x = mx - dragOffset.x; // Set x position directly to mouse position
                rect.velocity = 0; // Disable physics updates while dragging 
                rect.rotationalVelocity = 0; // Reset rotational velocity while dragging
            }
        });
    }
});

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Update game state
function update() {
    rectangles.forEach(rect => {
        if (!rect.isDragging) { // Disable physics updates for non-dragged rectangles
            // Apply gravity
            rect.velocity += gravity; // Increase velocity due to gravity 
            rect.y += rect.velocity; // Use existing velocity 

            // Apply friction to slow down the rectangles
            rect.velocity *= friction;

            // Update rotation based on angular velocity
            rect.rotationalVelocity *= angularDamping; // Apply damping to angular velocity
            if (Math.abs(rect.rotationalVelocity) > maxAngularVelocity) {
                rect.rotationalVelocity = Math.sign(rect.rotationalVelocity) * maxAngularVelocity; // Limit angular velocity
            }
            rect.rotation += rect.rotationalVelocity; // Update rotation

            // Prevent falling below the ground
            if (rect.y + rect.height > canvas.height) {
                rect.y = canvas.height - rect.height; // Reset position to ground level
                rect.velocity = 0; // Reset velocity to prevent bouncing when stacked
            }

            // Check for collisions with other rectangles
            rectangles.forEach(otherRect => {
                if (rect !== otherRect && isColliding(rect, otherRect)) {
                    resolveCollision(rect, otherRect);
                }
            });
        }
    });
}

// Collision detection
function isColliding(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Collision resolution
function resolveCollision(rect1, rect2) {
    const overlapX = (rect1.x + rect1.width) - rect2.x;
    const overlapY = (rect1.y + rect1.height) - rect2.y;

    if (overlapX < overlapY) {
        // Horizontal collision
        if (rect1.y + rect1.height <= rect2.y) {
            rect1.y -= overlapY; // Move rect1 up
            rect1.velocity = 0; // Reset velocity to prevent bouncing when stacked
        } else {
            rect1.x -= overlapX / 2; // Move rect1 left
            rect2.x += overlapX / 2; // Move rect2 right
        }
    } else {
        // Vertical collision
        if (rect1.x + rect1.width <= rect2.x) {
            rect1.x -= overlapX; // Move rect1 left
        } else {
            rect1.y -= overlapY; // Move rect1 up
            rect2.y += overlapY; // Move rect2 down
            rect1.velocity = 0; // Reset velocity to prevent bouncing when stacked
        }
    }
}

// Draw the game
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    rectangles.forEach(rect => rect.draw());
}

// Start the game
init();
