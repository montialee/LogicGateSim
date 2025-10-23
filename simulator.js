// Logic Gate Simulator
// Main application class

class LogicGateSimulator {
    constructor() {
        this.canvas = document.getElementById('circuitCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gates = [];
        this.wires = [];
        this.selectedGate = null;
        this.selectedOutput = null;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.deleteMode = false;

        this.initCanvas();
        this.initEventListeners();
        this.draw();
    }

    initCanvas() {
        // Set canvas size to fill the container
        const resizeCanvas = () => {
            const container = this.canvas.parentElement;
            this.canvas.width = container.clientWidth;
            this.canvas.height = container.clientHeight;
            this.draw();
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }

    initEventListeners() {
        // Gate palette buttons
        document.querySelectorAll('.gate-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const gateType = e.currentTarget.dataset.gate;
                this.addGate(gateType);
            });
        });

        // Control buttons
        document.getElementById('simulateBtn').addEventListener('click', () => this.simulate());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearAll());
        document.getElementById('deleteBtn').addEventListener('click', (e) => {
            this.deleteMode = !this.deleteMode;
            e.currentTarget.classList.toggle('active', this.deleteMode);
            this.updateStatus(this.deleteMode ? 'Modalità Elimina attiva - Clicca su porte o fili da eliminare' : 'Pronto');
        });

        // Canvas mouse events
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
    }

    addGate(type) {
        const x = this.canvas.width / 2 + (Math.random() - 0.5) * 100;
        const y = this.canvas.height / 2 + (Math.random() - 0.5) * 100;

        let gate;
        switch(type) {
            case 'INPUT':
                gate = new InputGate(x, y);
                break;
            case 'OUTPUT':
                gate = new OutputGate(x, y);
                break;
            case 'NOT':
                gate = new NotGate(x, y);
                break;
            default:
                gate = new LogicGate(x, y, type);
        }

        this.gates.push(gate);
        this.draw();
        this.updateStatus(`Aggiunta porta ${type}`);
    }

    handleMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (this.deleteMode) {
            this.handleDelete(x, y);
            return;
        }

        // Check if clicking on a gate
        for (let i = this.gates.length - 1; i >= 0; i--) {
            const gate = this.gates[i];

            // Check if clicking on input pin
            const inputPin = gate.getInputPinAt(x, y);
            if (inputPin !== null) {
                if (this.selectedOutput) {
                    this.connectWire(this.selectedOutput, { gate, index: inputPin });
                    this.selectedOutput = null;
                } else if (gate.type === 'INPUT') {
                    gate.toggle();
                    this.draw();
                }
                return;
            }

            // Check if clicking on output pin
            const outputPin = gate.getOutputPinAt(x, y);
            if (outputPin !== null) {
                this.selectedOutput = { gate, index: outputPin };
                this.updateStatus('Seleziona un input per connettere');
                return;
            }

            // Check if clicking on gate body
            if (gate.contains(x, y)) {
                this.selectedGate = gate;
                this.isDragging = true;
                this.dragOffset.x = x - gate.x;
                this.dragOffset.y = y - gate.y;
                return;
            }
        }

        // Cancel wire selection if clicking elsewhere
        this.selectedOutput = null;
        this.updateStatus('Pronto');
    }

    handleMouseMove(e) {
        if (!this.isDragging || !this.selectedGate) return;

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        this.selectedGate.x = x - this.dragOffset.x;
        this.selectedGate.y = y - this.dragOffset.y;
        this.draw();
    }

    handleMouseUp(e) {
        this.isDragging = false;
        this.selectedGate = null;
    }

    handleDelete(x, y) {
        // Try to delete a wire first
        for (let i = this.wires.length - 1; i >= 0; i--) {
            const wire = this.wires[i];
            if (this.isPointNearWire(x, y, wire)) {
                this.wires.splice(i, 1);
                this.draw();
                this.updateStatus('Filo eliminato');
                return;
            }
        }

        // Try to delete a gate
        for (let i = this.gates.length - 1; i >= 0; i--) {
            if (this.gates[i].contains(x, y)) {
                const gate = this.gates[i];

                // Remove all wires connected to this gate
                this.wires = this.wires.filter(wire =>
                    wire.from.gate !== gate && wire.to.gate !== gate
                );

                this.gates.splice(i, 1);
                this.draw();
                this.updateStatus('Porta eliminata');
                return;
            }
        }
    }

    isPointNearWire(x, y, wire) {
        const from = wire.from.gate.getOutputPinPosition(wire.from.index);
        const to = wire.to.gate.getInputPinPosition(wire.to.index);

        const distance = this.pointToLineDistance(x, y, from.x, from.y, to.x, to.y);
        return distance < 10;
    }

    pointToLineDistance(px, py, x1, y1, x2, y2) {
        const A = px - x1;
        const B = py - y1;
        const C = x2 - x1;
        const D = y2 - y1;

        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        let param = -1;

        if (lenSq !== 0) param = dot / lenSq;

        let xx, yy;

        if (param < 0) {
            xx = x1;
            yy = y1;
        } else if (param > 1) {
            xx = x2;
            yy = y2;
        } else {
            xx = x1 + param * C;
            yy = y1 + param * D;
        }

        const dx = px - xx;
        const dy = py - yy;
        return Math.sqrt(dx * dx + dy * dy);
    }

    connectWire(from, to) {
        // Check if connection already exists
        const exists = this.wires.some(wire =>
            wire.from.gate === from.gate &&
            wire.from.index === from.index &&
            wire.to.gate === to.gate &&
            wire.to.index === to.index
        );

        if (!exists) {
            this.wires.push({ from, to });
            this.draw();
            this.updateStatus('Filo connesso');
        }
    }

    simulate() {
        // Reset all gates
        this.gates.forEach(gate => gate.resetOutput());

        // Propagate signals through the circuit
        let changed = true;
        let iterations = 0;
        const maxIterations = 100;

        while (changed && iterations < maxIterations) {
            changed = false;
            iterations++;

            // Update all gates based on their inputs
            this.gates.forEach(gate => {
                if (gate.type !== 'INPUT') {
                    const oldOutput = gate.output;

                    // Get input values from connected wires
                    const inputs = [];
                    this.wires.forEach(wire => {
                        if (wire.to.gate === gate) {
                            inputs[wire.to.index] = wire.from.gate.getOutputValue(wire.from.index);
                        }
                    });

                    gate.compute(inputs);

                    if (oldOutput !== gate.output) {
                        changed = true;
                    }
                }
            });
        }

        this.draw();
        this.updateStatus(`Simulazione completata (${iterations} iterazioni)`);
    }

    clearAll() {
        if (confirm('Sei sicuro di voler cancellare tutto?')) {
            this.gates = [];
            this.wires = [];
            this.selectedGate = null;
            this.selectedOutput = null;
            this.draw();
            this.updateStatus('Canvas pulito');
        }
    }

    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw wires
        this.wires.forEach(wire => {
            const from = wire.from.gate.getOutputPinPosition(wire.from.index);
            const to = wire.to.gate.getInputPinPosition(wire.to.index);
            const value = wire.from.gate.getOutputValue(wire.from.index);

            this.ctx.strokeStyle = value === true ? '#28a745' :
                                  value === false ? '#dc3545' :
                                  '#6c757d';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.moveTo(from.x, from.y);
            this.ctx.lineTo(to.x, to.y);
            this.ctx.stroke();
        });

        // Draw gates
        this.gates.forEach(gate => gate.draw(this.ctx));
    }

    updateStatus(message) {
        document.getElementById('status').textContent = message;
    }
}

// Base Logic Gate class
class LogicGate {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 80;
        this.height = 60;
        this.numInputs = 2;
        this.numOutputs = 1;
        this.output = null;
    }

    contains(x, y) {
        return x >= this.x - this.width/2 &&
               x <= this.x + this.width/2 &&
               y >= this.y - this.height/2 &&
               y <= this.y + this.height/2;
    }

    getInputPinPosition(index) {
        const spacing = this.height / (this.numInputs + 1);
        return {
            x: this.x - this.width/2,
            y: this.y - this.height/2 + spacing * (index + 1)
        };
    }

    getOutputPinPosition(index) {
        return {
            x: this.x + this.width/2,
            y: this.y
        };
    }

    getInputPinAt(x, y) {
        for (let i = 0; i < this.numInputs; i++) {
            const pos = this.getInputPinPosition(i);
            const dist = Math.sqrt((x - pos.x)**2 + (y - pos.y)**2);
            if (dist < 8) return i;
        }
        return null;
    }

    getOutputPinAt(x, y) {
        const pos = this.getOutputPinPosition(0);
        const dist = Math.sqrt((x - pos.x)**2 + (y - pos.y)**2);
        return dist < 8 ? 0 : null;
    }

    getOutputValue(index) {
        return this.output;
    }

    resetOutput() {
        if (this.type !== 'INPUT') {
            this.output = null;
        }
    }

    compute(inputs) {
        const a = inputs[0];
        const b = inputs[1];

        if (a === null || a === undefined) return;
        if (this.numInputs > 1 && (b === null || b === undefined)) return;

        switch(this.type) {
            case 'AND':
                this.output = a && b;
                break;
            case 'OR':
                this.output = a || b;
                break;
            case 'NAND':
                this.output = !(a && b);
                break;
            case 'NOR':
                this.output = !(a || b);
                break;
            case 'XOR':
                this.output = a !== b;
                break;
            case 'XNOR':
                this.output = a === b;
                break;
        }
    }

    draw(ctx) {
        // Draw gate body
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        ctx.fillRect(this.x - this.width/2, this.y - this.height/2, this.width, this.height);
        ctx.strokeRect(this.x - this.width/2, this.y - this.height/2, this.width, this.height);

        // Draw gate label
        ctx.fillStyle = '#333333';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.type, this.x, this.y);

        // Draw input pins
        for (let i = 0; i < this.numInputs; i++) {
            const pos = this.getInputPinPosition(i);
            ctx.fillStyle = '#667eea';
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#333333';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Draw output pin
        const outPos = this.getOutputPinPosition(0);
        ctx.fillStyle = this.output === true ? '#28a745' :
                       this.output === false ? '#dc3545' :
                       '#667eea';
        ctx.beginPath();
        ctx.arc(outPos.x, outPos.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

// NOT Gate (1 input)
class NotGate extends LogicGate {
    constructor(x, y) {
        super(x, y, 'NOT');
        this.numInputs = 1;
    }

    compute(inputs) {
        const a = inputs[0];
        if (a !== null && a !== undefined) {
            this.output = !a;
        }
    }
}

// Input Gate
class InputGate extends LogicGate {
    constructor(x, y) {
        super(x, y, 'INPUT');
        this.numInputs = 0;
        this.output = false;
        this.width = 60;
        this.height = 50;
    }

    toggle() {
        this.output = !this.output;
    }

    draw(ctx) {
        // Draw switch-like body
        ctx.fillStyle = this.output ? '#28a745' : '#dc3545';
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Draw label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.output ? '1' : '0', this.x, this.y);

        // Draw output pin
        const outPos = this.getOutputPinPosition(0);
        ctx.fillStyle = this.output ? '#28a745' : '#dc3545';
        ctx.beginPath();
        ctx.arc(outPos.x, outPos.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

// Output Gate
class OutputGate extends LogicGate {
    constructor(x, y) {
        super(x, y, 'OUTPUT');
        this.numInputs = 1;
        this.numOutputs = 0;
        this.width = 60;
        this.height = 50;
    }

    compute(inputs) {
        this.output = inputs[0];
    }

    draw(ctx) {
        // Draw LED-like display
        ctx.fillStyle = this.output === true ? '#28a745' :
                       this.output === false ? '#6c757d' :
                       '#e9ecef';
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Draw label
        ctx.fillStyle = this.output === true ? '#ffffff' : '#333333';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.output === true ? '1' :
                    this.output === false ? '0' :
                    '?', this.x, this.y);

        // Draw input pin
        const inPos = this.getInputPinPosition(0);
        ctx.fillStyle = '#667eea';
        ctx.beginPath();
        ctx.arc(inPos.x, inPos.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

// Initialize the simulator when the page loads
window.addEventListener('DOMContentLoaded', () => {
    const simulator = new LogicGateSimulator();
});
