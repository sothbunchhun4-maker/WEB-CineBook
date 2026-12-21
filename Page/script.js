// Simple CINEBOOK JavaScript. Bookings are saved in this browser only.
const $ = id => document.getElementById(id);
const movies = ['Spider-Man: Brand New Day', 'The Odyssey', 'Insidious', 'DoomsDay', 'Toy Story 5', 'Verity'];
const ticketPrice = 5; // $5 per seat, as in the original movie pages.
function getBookings() {
    try {
        const data = JSON.parse(localStorage.getItem('bookings') || '[]');
        return Array.isArray(data) ? data : [];
    } catch { return []; }
}
function saveBookings(bookings) { localStorage.setItem('bookings', JSON.stringify(bookings)); }

// Home: filter movie cards.
if ($('search')) {
    $('search').addEventListener('input', () => {
        const query = $('search').value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        let found = 0;
        document.querySelectorAll('.movie').forEach(card => {
            const name = card.querySelector('h3').textContent.toLowerCase().replace(/[^a-z0-9]/g, '');
            const show = name.includes(query);
            card.hidden = !show;
            if (show) found++;
        });
        $('noResults').hidden = found > 0;
    });
}

// Booking: choose time, choose seats, and save.
if ($('seats')) {
    const requestedMovie = new URLSearchParams(location.search).get('movie');
    const movie = $('movieTitle') ? (movies.includes(requestedMovie) ? requestedMovie : movies[0]) : document.querySelector('.movie-details h2').textContent;
    if ($('movieTitle')) $('movieTitle').textContent = movie;
    let chosenTime = '';
    const selected = new Set();
    const seatNames = ['A','B','C','D','E'].flatMap(row => Array.from({length: 10}, (_, i) => row + (i + 1)));
    function bookedSeats() {
        return getBookings().filter(b => b.movie === movie && b.time === chosenTime)
            .flatMap(b => Array.isArray(b.seats) ? b.seats : []);
    }
    function updateTotal() {
        $('seatCount').textContent = 'Seats Selected: ' + selected.size;
        $('totalPrice').textContent = 'Total: $' + selected.size * ticketPrice;
    }
    function showSeats() {
        $('seats').replaceChildren();
        const taken = bookedSeats();
        ['A','B','C','D','E'].forEach(row => {
            const line = document.createElement('div'); line.className = 'seat-row';
            seatNames.filter(s => s.startsWith(row)).forEach(name => {
                const btn = document.createElement('button');
                btn.type = 'button'; btn.textContent = name; btn.className = 'seat';
                if (taken.includes(name)) { btn.classList.add('booked'); btn.disabled = true; }
                btn.addEventListener('click', () => {
                    if (selected.has(name)) { selected.delete(name); btn.classList.remove('selected'); }
                    else { selected.add(name); btn.classList.add('selected'); }
                    updateTotal();
                });
                line.append(btn);
            });
            $('seats').append(line);
        });
        updateTotal();
    }
    document.querySelectorAll('#times button').forEach(button => {
        button.addEventListener('click', () => {
            chosenTime = button.textContent;
            document.querySelectorAll('#times button').forEach(b => b.classList.remove('active'));
            button.classList.add('active');
            selected.clear(); showSeats();
        });
    });
    showSeats();
    $('bookNow').addEventListener('click', () => {
        if (!chosenTime) return alert('Please select a showtime.');
        if (!selected.size) return alert('Please select a seat.');
        const bookings = getBookings();
        const taken = bookedSeats();
        if ([...selected].some(s => taken.includes(s))) { showSeats(); return alert('A seat was already booked. Please choose again.'); }
        bookings.push({ movie, time: chosenTime, seats: [...selected], total: selected.size * ticketPrice });
        saveBookings(bookings);
        alert('Booking successful!'); location.href = location.pathname.includes('/Movie/') ? '../Page/Profile.html' : 'Profile.html';
    });
}

// Profile: display and clear saved bookings.
if ($('bookingRow')) {
    const bookings = getBookings();
    const body = $('bookingRow');
    if (!bookings.length) {
        const row = body.insertRow(); const cell = row.insertCell();
        cell.colSpan = 4; cell.textContent = 'No bookings yet.';
    }
    bookings.forEach(b => {
        const row = body.insertRow();
        [b.movie, b.time, Array.isArray(b.seats) ? b.seats.join(', ') : '', '$' + b.total].forEach(text => {
            row.insertCell().textContent = String(text ?? '');
        });
    });
    const name = sessionStorage.getItem('cinebookName');
    if (name) $('memberName').textContent = name + ' (demo account)';
    $('clearBookings').addEventListener('click', () => {
        if (confirm('Clear all bookings?')) { localStorage.removeItem('bookings'); location.reload(); }
    });
}

// Login and register are front-end demos, NOT secure authentication.
if ($('loginForm')) $('loginForm').addEventListener('submit', event => {
    event.preventDefault();
    sessionStorage.setItem('cinebookName', $('loginEmail').value);
    location.href = 'Profile.html';
});
if ($('registerForm')) $('registerForm').addEventListener('submit', event => {
    event.preventDefault();
    sessionStorage.setItem('cinebookName', $('fullName').value.trim());
    location.href = 'Profile.html';
});
