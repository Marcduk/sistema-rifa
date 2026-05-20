const database = firebase.database();
const ticketsRef = database.ref('tickets');
const TOTAL_TICKETS = 500;

let selectedTicket = null;

function initializeTickets() {
    ticketsRef.once('value').then(snapshot => {
        if (!snapshot.exists()) {
            const tickets = {};
            for (let i = 1; i <= TOTAL_TICKETS; i++) {
                tickets[i] = {
                    number: i,
                    status: 'available',
                    nombre: null,
                    telefono: null,
                    timestamp: null
                };
            }
            ticketsRef.set(tickets);
        }
    });
}

function renderTickets(tickets) {
    const grid = document.getElementById('ticket-grid');
    grid.innerHTML = '';
    let soldCount = 0;
    
    for (let i = 1; i <= TOTAL_TICKETS; i++) {
        const ticket = tickets[i] || { status: 'available' };
        const div = document.createElement('div');
        div.className = `ticket ${ticket.status}`;
        div.textContent = String(i).padStart(2, '0');
        div.dataset.number = i;
        
        if (ticket.status === 'sold') {
            soldCount++;
            div.title = `Vendido - ${ticket.nombre}`;
        } else {
            div.onclick = () => selectTicket(i);
        }
        grid.appendChild(div);
    }
    
    document.getElementById('sold-tickets').textContent = soldCount;
    document.getElementById('available-tickets').textContent = TOTAL_TICKETS - soldCount;
}

function selectTicket(number) {
    document.querySelectorAll('.ticket.selected').forEach(t => {
        if (!t.classList.contains('sold')) t.classList.remove('selected');
    });
    
    selectedTicket = number;
    const ticketEl = document.querySelector(`[data-number="${number}"]`);
    if (ticketEl) ticketEl.classList.add('selected');
    
    document.getElementById('selected-number').textContent = String(number).padStart(2, '0');
    document.getElementById('payment-number').textContent = String(number).padStart(2, '0');
    document.getElementById('purchase-modal').style.display = 'block';
    document.getElementById('purchase-form').reset();
}

document.querySelector('.close').onclick = () => {
    document.getElementById('purchase-modal').style.display = 'none';
    document.querySelectorAll('.ticket.selected').forEach(t => {
        if (!t.classList.contains('sold')) t.classList.remove('selected');
    });
};

document.getElementById('purchase-form').onsubmit = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;
    
    const nombre = document.getElementById('nombre').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    
    const ticketRef = ticketsRef.child(selectedTicket);
    
    await ticketRef.transaction((ticket) => {
        if (ticket === null || ticket.status === 'sold') return;
        return {
            ...ticket,
            status: 'sold',
            nombre: nombre,
            telefono: telefono,
            timestamp: Date.now()
        };
    }, (error, committed) => {
        if (error || !committed) {
            showError();
        } else {
            showSuccess(selectedTicket);
            document.getElementById('purchase-modal').style.display = 'none';
        }
    });
};

function showSuccess(number) {
    document.getElementById('success-number').textContent = String(number).padStart(2, '0');
    document.getElementById('success-modal').style.display = 'block';
}

function closeSuccessModal() {
    document.getElementById('success-modal').style.display = 'none';
}

function showError() {
    document.getElementById('error-modal').style.display = 'block';
    document.getElementById('purchase-modal').style.display = 'none';
}

function closeErrorModal() {
    document.getElementById('error-modal').style.display = 'none';
}

window.onclick = (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
        if (e.target.id === 'purchase-modal') {
            document.querySelectorAll('.ticket.selected').forEach(t => {
                if (!t.classList.contains('sold')) t.classList.remove('selected');
            });
        }
    }
};

ticketsRef.on('value', (snapshot) => {
    renderTickets(snapshot.val() || {});
});

initializeTickets();