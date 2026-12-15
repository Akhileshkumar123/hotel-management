(() => {
    'use strict';

    const APP_NAME = 'Akhilesh Hotel Management';
    const CURRENCY_SYMBOL = '₹';
    const STORAGE_KEY = 'akhilesh_hotel_db_v1';
    const SESSION_KEY = 'akhilesh_hotel_session_v1';
    const REMEMBER_USER_KEY = 'akhilesh_hotel_remember_user_v1';
    const FLASH_KEY = 'akhilesh_hotel_flash_v1';

    const DEFAULT_ROOM_PRICES = {
        Standard: 2000,
        Deluxe: 3000,
        Suite: 4500,
        Family: 3800,
        Single: 1500
    };

    const DEFAULT_HOTEL_SETTINGS = {
        hotel_name: 'Akhilesh Hotel',
        tagline: 'HOTEL MANAGEMENT',
        phone: '+91 98765 43210',
        email: 'frontdesk@akhileshhotel.com',
        address: 'Roopena Agrahara, Bommanahalli, Bangalore',
        location_description: 'Roopena Agrahara is a residential sub-locality of Bommanahalli located in the southern side of Bangalore city. Great approach via roadways and excellent connectivity to Electronic City are the major factors boosting the real estate market of Roopena Agrahara.',
        career_objective: 'To deliver warm, reliable hospitality and streamlined hotel operations in Roopena Agrahara, Bangalore—combining attentive guest service, transparent billing, and modern digital management for every stay.',
        gst_number: '',
        checkin_time: '12:00 PM',
        checkout_time: '11:00 AM',
        upi_id: 'akhileshhotel@upi',
        payee_name: 'Akhilesh Hotel Management'
    };

    const NAV_ITEMS = [
        { key: 'dashboard', label: 'Dashboard', icon: '▦' },
        { key: 'rooms', label: 'Rooms', icon: '▤' },
        { key: 'bookings', label: 'Bookings', icon: '▣' },
        { key: 'customers', label: 'Customers', icon: '♙' },
        { key: 'checkin_checkout', label: 'Check-in / out', icon: '⇄' },
        { key: 'restaurant', label: 'Restaurant', icon: '♨' },
        { key: 'billing', label: 'Billing', icon: '₹' },
        { key: 'reports', label: 'Reports', icon: '▥' },
        { key: 'career_location', label: 'Career & Location', icon: '⌖' },
        { key: 'hotel_details', label: 'Hotel details', icon: '⚙' }
    ];

    const PAGE_TITLES = {
        dashboard: 'Dashboard',
        rooms: 'Room management',
        bookings: 'Booking management',
        customers: 'Customer management',
        checkin_checkout: 'Check-in / Check-out',
        restaurant: 'Restaurant management',
        billing: 'Billing & invoices',
        reports: 'Reports & analytics',
        career_location: 'Career & Location',
        hotel_details: 'Hotel details',
        hotel_overview: 'Akhilesh Hotel Overview'
    };

    const uiState = {
        flash: null,
        authTab: 'login',
        customerSearch: '',
        bookingFilter: 'all',
        reportFrom: '',
        reportTo: '',
        focusNewBooking: false,
        payModalInvoiceId: null,
        payMethod: 'UPI',
        receiptModalInvoiceId: null
    };

    function escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function money(amount) {
        const num = Number(amount) || 0;
        return CURRENCY_SYMBOL + num.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function toLocalDateStr(date = new Date()) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function parseLocalDate(dateStr) {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
        if (!match) return null;
        const y = Number(match[1]);
        const m = Number(match[2]) - 1;
        const d = Number(match[3]);
        const dt = new Date(y, m, d);
        if (dt.getFullYear() !== y || dt.getMonth() !== m || dt.getDate() !== d) return null;
        return dt;
    }

    function addDays(dateStr, days) {
        const dt = parseLocalDate(dateStr) || new Date();
        dt.setDate(dt.getDate() + days);
        return toLocalDateStr(dt);
    }

    function diffDays(fromStr, toStr) {
        const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fromStr);
        const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(toStr);
        if (!a || !b) return 0;
        const utcA = Date.UTC(Number(a[1]), Number(a[2]) - 1, Number(a[3]));
        const utcB = Date.UTC(Number(b[1]), Number(b[2]) - 1, Number(b[3]));
        return Math.round((utcB - utcA) / 86400000);
    }

    function formatDateShort(dateStr) {
        const dt = parseLocalDate(dateStr);
        if (!dt) return '';
        return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    }

    function formatDateMedium(dateStrOrIso) {
        if (!dateStrOrIso) return '';
        const dt = /^\d{4}-\d{2}-\d{2}$/.test(dateStrOrIso)
            ? parseLocalDate(dateStrOrIso)
            : new Date(dateStrOrIso);
        if (!dt || Number.isNaN(dt.getTime())) return '';
        return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    function formatDateTime(isoStr) {
        const dt = new Date(isoStr);
        if (Number.isNaN(dt.getTime())) return '';
        const datePart = dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
        const timePart = dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        return `${datePart}, ${timePart}`;
    }

    function formatTopDate() {
        const dt = new Date();
        const weekday = dt.toLocaleDateString('en-US', { weekday: 'short' });
        const day = String(dt.getDate()).padStart(2, '0');
        const month = dt.toLocaleDateString('en-US', { month: 'short' });
        const year = dt.getFullYear();
        return `${weekday}, ${day} ${month} ${year}`;
    }

    function isoToLocalDateStr(isoStr) {
        const dt = new Date(isoStr);
        if (Number.isNaN(dt.getTime())) return '';
        return toLocalDateStr(dt);
    }

    function statusLabel(status) {
        const text = String(status || '').replace(/_/g, ' ');
        return text.charAt(0).toUpperCase() + text.slice(1);
    }

    function bookingTypeKey(type) {
        if (type === 'walk_in' || type === 'reservation_app' || type === 'reservation') {
            return type;
        }
        return 'reservation';
    }

    function bookingTypeLabel(type) {
        const key = bookingTypeKey(type);
        if (key === 'walk_in') return 'Walk-in';
        if (key === 'reservation_app') return 'Reservation App';
        return 'Reservation';
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function randomHex(bytesCount) {
        const arr = new Uint8Array(bytesCount);
        if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
            window.crypto.getRandomValues(arr);
        } else {
            for (let i = 0; i < bytesCount; i += 1) {
                arr[i] = Math.floor(Math.random() * 256);
            }
        }
        return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
    }

    // Pure-JS SHA-256 fallback so hashing works even on file:// origins without crypto.subtle.
    function sha256Fallback(ascii) {
        const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
        const maxWord = 2 ** 32;
        const result = [];
        const words = [];
        const asciiBitLength = ascii.length * 8;

        let hash = sha256Fallback.h || [];
        const k = sha256Fallback.k || [];
        let primeCounter = k.length;
        const isComposite = {};

        for (let candidate = 2; primeCounter < 64; candidate += 1) {
            if (!isComposite[candidate]) {
                for (let i = 0; i < 313; i += candidate) {
                    isComposite[i] = candidate;
                }
                hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
                k[primeCounter] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
                primeCounter += 1;
            }
        }
        sha256Fallback.h = hash;
        sha256Fallback.k = k;
        hash = hash.slice(0, 8);

        let padded = ascii + '\x80';
        while ((padded.length % 64) - 56) padded += '\x00';
        for (let i = 0; i < padded.length; i += 1) {
            const j = padded.charCodeAt(i);
            if (j >> 8) return '';
            words[i >> 2] |= j << (((3 - i) % 4) * 8);
        }
        words[words.length] = (asciiBitLength / maxWord) | 0;
        words[words.length] = asciiBitLength;

        for (let j = 0; j < words.length;) {
            const w = words.slice(j, j += 16);
            const oldHash = hash.slice(0);

            for (let i = 0; i < 64; i += 1) {
                const w15 = w[i - 15];
                const w2 = w[i - 2];
                const a = hash[0];
                const e = hash[4];
                const temp1 = hash[7]
                    + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
                    + ((e & hash[5]) ^ (~e & hash[6]))
                    + k[i]
                    + (w[i] = i < 16 ? w[i] : (
                        w[i - 16]
                        + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
                        + w[i - 7]
                        + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
                    ) | 0);
                const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
                    + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

                hash = [(temp1 + temp2) | 0].concat(hash);
                hash[4] = (hash[4] + temp1) | 0;
                hash.pop();
            }

            for (let i = 0; i < 8; i += 1) {
                hash[i] = (hash[i] + oldHash[i]) | 0;
            }
        }

        for (let i = 0; i < 8; i += 1) {
            for (let j = 3; j + 1; j -= 1) {
                const b = (hash[i] >> (j * 8)) & 255;
                result.push((b < 16 ? '0' : '') + b.toString(16));
            }
        }
        return result.join('');
    }

    async function sha256Hex(text) {
        if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
            try {
                const bytes = new TextEncoder().encode(text);
                const digest = await window.crypto.subtle.digest('SHA-256', bytes);
                return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
            } catch (_) {
                // Fallback when subtle fails on restricted origins.
            }
        }
        const utf8 = unescape(encodeURIComponent(text));
        return sha256Fallback(utf8);
    }

    async function hashPassword(password, salt = randomHex(16)) {
        const digest = await sha256Hex(`${salt}:${password}`);
        return `${salt}:${digest}`;
    }

    async function verifyPassword(password, storedHash) {
        const parts = String(storedHash || '').split(':');
        if (parts.length !== 2) return false;
        const [salt, expected] = parts;
        const actual = await sha256Hex(`${salt}:${password}`);
        return actual === expected;
    }

    // Pure-JS ISO/IEC 18004 Byte-mode QR generator (Versions 1-10, ECC Level M).
    const QR_ECC_M = [
        null,
        [16, 10, 1, 16, 0, 0],
        [28, 16, 1, 28, 0, 0],
        [44, 26, 1, 44, 0, 0],
        [64, 18, 2, 32, 0, 0],
        [86, 24, 2, 43, 0, 0],
        [108, 16, 4, 27, 0, 0],
        [124, 18, 4, 31, 0, 0],
        [154, 22, 2, 38, 2, 39],
        [182, 22, 3, 36, 2, 37],
        [216, 26, 4, 43, 1, 44]
    ];

    const QR_ALIGN = [
        null,
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50]
    ];

    function qrGfMul(a, b) {
        let res = 0;
        for (let i = 7; i >= 0; i -= 1) {
            res = (res << 1) ^ ((res >>> 7) * 0x11d);
            if ((b >>> i) & 1) res ^= a;
        }
        return res;
    }

    function qrRsDivisor(degree) {
        let result = new Array(degree).fill(0);
        result[degree - 1] = 1;
        let root = 1;
        for (let i = 0; i < degree; i += 1) {
            for (let j = 0; j < degree; j += 1) {
                result[j] = qrGfMul(result[j], root);
                if (j + 1 < degree) result[j] ^= result[j + 1];
            }
            root = qrGfMul(root, 0x02);
        }
        return result;
    }

    function qrRsRemainder(data, divisor) {
        const result = new Array(divisor.length).fill(0);
        for (const b of data) {
            const factor = b ^ result.shift();
            result.push(0);
            for (let i = 0; i < divisor.length; i += 1) {
                result[i] ^= qrGfMul(divisor[i], factor);
            }
        }
        return result;
    }

    function encodeUtf8Bytes(str) {
        if (typeof TextEncoder !== 'undefined') {
            return Array.from(new TextEncoder().encode(str));
        }
        const utf8 = unescape(encodeURIComponent(str));
        const bytes = [];
        for (let i = 0; i < utf8.length; i += 1) {
            bytes.push(utf8.charCodeAt(i));
        }
        return bytes;
    }

    function buildQrMatrix(text) {
        const payload = encodeUtf8Bytes(text);
        let version = 1;
        while (version <= 10) {
            const countBits = version >= 10 ? 16 : 8;
            const totalBitsNeeded = 4 + countBits + payload.length * 8;
            if (totalBitsNeeded <= QR_ECC_M[version][0] * 8) break;
            version += 1;
        }
        if (version > 10) return null;

        const [dataCap, ecPerBlock, b1Count, b1Len, b2Count, b2Len] = QR_ECC_M[version];
        const bits = [];
        const pushBits = (val, len) => {
            for (let i = len - 1; i >= 0; i -= 1) {
                bits.push((val >>> i) & 1);
            }
        };

        pushBits(0b0100, 4);
        pushBits(payload.length, version >= 10 ? 16 : 8);
        for (const byte of payload) pushBits(byte, 8);

        const capBits = dataCap * 8;
        const term = Math.min(4, capBits - bits.length);
        for (let i = 0; i < term; i += 1) bits.push(0);
        while (bits.length % 8 !== 0) bits.push(0);

        const dataCw = [];
        for (let i = 0; i < bits.length; i += 8) {
            let byte = 0;
            for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
            dataCw.push(byte);
        }
        let padToggle = 0;
        while (dataCw.length < dataCap) {
            dataCw.push(padToggle === 0 ? 0xec : 0x11);
            padToggle ^= 1;
        }

        const divisor = qrRsDivisor(ecPerBlock);
        const blocks = [];
        let offset = 0;
        const totalBlocks = b1Count + b2Count;
        for (let i = 0; i < totalBlocks; i += 1) {
            const len = i < b1Count ? b1Len : b2Len;
            const blockData = dataCw.slice(offset, offset + len);
            offset += len;
            const ec = qrRsRemainder(blockData, divisor);
            blocks.push({ data: blockData, ec });
        }

        const allCw = [];
        const maxDataLen = Math.max(b1Len, b2Len);
        for (let i = 0; i < maxDataLen; i += 1) {
            for (const blk of blocks) {
                if (i < blk.data.length) allCw.push(blk.data[i]);
            }
        }
        for (let i = 0; i < ecPerBlock; i += 1) {
            for (const blk of blocks) {
                allCw.push(blk.ec[i]);
            }
        }

        const size = version * 4 + 17;
        const modules = Array.from({ length: size }, () => new Array(size).fill(false));
        const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));

        const setFunc = (r, c, dark) => {
            if (r >= 0 && r < size && c >= 0 && c < size) {
                modules[r][c] = dark;
                isFunc[r][c] = true;
            }
        };

        const drawFinder = (top, left) => {
            for (let dy = -1; dy <= 7; dy += 1) {
                for (let dx = -1; dx <= 7; dx += 1) {
                    const r = top + dy;
                    const c = left + dx;
                    if (r < 0 || r >= size || c < 0 || c >= size) continue;
                    const dist = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
                    setFunc(r, c, dist !== 2 && dist !== 4);
                }
            }
        };

        drawFinder(0, 0);
        drawFinder(0, size - 7);
        drawFinder(size - 7, 0);

        for (let i = 8; i < size - 8; i += 1) {
            const dark = i % 2 === 0;
            setFunc(6, i, dark);
            setFunc(i, 6, dark);
        }

        const alignPos = QR_ALIGN[version];
        for (let i = 0; i < alignPos.length; i += 1) {
            for (let j = 0; j < alignPos.length; j += 1) {
                const isCorner = (i === 0 && j === 0)
                    || (i === 0 && j === alignPos.length - 1)
                    || (i === alignPos.length - 1 && j === 0);
                if (isCorner) continue;
                const cr = alignPos[i];
                const cc = alignPos[j];
                for (let dy = -2; dy <= 2; dy += 1) {
                    for (let dx = -2; dx <= 2; dx += 1) {
                        setFunc(cr + dy, cc + dx, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
                    }
                }
            }
        }

        setFunc(4 * version + 9, 8, true);

        // Reserve format and version areas before placing data bits.
        for (let i = 0; i <= 8; i += 1) {
            if (i !== 6) {
                setFunc(8, i, false);
                setFunc(i, 8, false);
            }
        }
        for (let i = 0; i < 8; i += 1) {
            setFunc(8, size - 1 - i, false);
            if (i < 7) setFunc(size - 1 - i, 8, false);
        }

        if (version >= 7) {
            let rem = version << 12;
            for (let i = 5; i >= 0; i -= 1) {
                if ((rem >>> (i + 12)) & 1) rem ^= 0x1f25 << i;
            }
            const verBits = (version << 12) | rem;
            for (let i = 0; i < 18; i += 1) {
                const dark = Boolean((verBits >>> i) & 1);
                const a = Math.floor(i / 3);
                const b = (size - 11) + (i % 3);
                setFunc(a, b, dark);
                setFunc(b, a, dark);
            }
        }

        const allBits = [];
        for (const cw of allCw) {
            for (let i = 7; i >= 0; i -= 1) allBits.push((cw >>> i) & 1);
        }

        let bitIdx = 0;
        let upward = true;
        for (let right = size - 1; right >= 1; right -= 2) {
            if (right === 6) right = 5;
            for (let step = 0; step < size; step += 1) {
                const r = upward ? (size - 1 - step) : step;
                for (let dx = 0; dx < 2; dx += 1) {
                    const c = right - dx;
                    if (!isFunc[r][c]) {
                        modules[r][c] = bitIdx < allBits.length ? allBits[bitIdx] === 1 : false;
                        bitIdx += 1;
                    }
                }
            }
            upward = !upward;
        }

        const maskFn = [
            (r, c) => (r + c) % 2 === 0,
            (r) => r % 2 === 0,
            (_, c) => c % 3 === 0,
            (r, c) => (r + c) % 3 === 0,
            (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
            (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
            (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
            (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
        ];

        const applyMaskAndFormat = (grid, mask) => {
            const m = grid.map((row, r) => row.map((val, c) => (!isFunc[r][c] && maskFn[mask](r, c) ? !val : val)));
            const fmtData = mask; // ECC level M = 00
            let rem = fmtData << 10;
            for (let i = 4; i >= 0; i -= 1) {
                if ((rem >>> (i + 10)) & 1) rem ^= 0x537 << i;
            }
            const fmt = ((fmtData << 10) | rem) ^ 0x5412;

            for (let i = 0; i <= 5; i += 1) m[8][i] = Boolean((fmt >>> (14 - i)) & 1);
            m[8][7] = Boolean((fmt >>> 8) & 1);
            m[8][8] = Boolean((fmt >>> 7) & 1);
            m[7][8] = Boolean((fmt >>> 6) & 1);
            for (let i = 0; i <= 5; i += 1) m[5 - i][8] = Boolean((fmt >>> (5 - i)) & 1);

            for (let i = 0; i <= 6; i += 1) m[size - 1 - i][8] = Boolean((fmt >>> (14 - i)) & 1);
            for (let i = 0; i <= 7; i += 1) m[8][size - 8 + i] = Boolean((fmt >>> (7 - i)) & 1);
            return m;
        };

        const penaltyScore = (m) => {
            let score = 0;
            const runScore = (getCell) => {
                for (let i = 0; i < size; i += 1) {
                    let runColor = getCell(i, 0);
                    let runLen = 1;
                    for (let j = 1; j < size; j += 1) {
                        const cur = getCell(i, j);
                        if (cur === runColor) {
                            runLen += 1;
                        } else {
                            if (runLen >= 5) score += 3 + (runLen - 5);
                            runColor = cur;
                            runLen = 1;
                        }
                    }
                    if (runLen >= 5) score += 3 + (runLen - 5);
                }
            };
            runScore((r, c) => m[r][c]);
            runScore((c, r) => m[r][c]);

            for (let r = 0; r < size - 1; r += 1) {
                for (let c = 0; c < size - 1; c += 1) {
                    const v = m[r][c];
                    if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) {
                        score += 3;
                    }
                }
            }

            const checkFinderPattern = (getCell) => {
                for (let i = 0; i < size; i += 1) {
                    for (let j = 0; j <= size - 11; j += 1) {
                        const a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => getCell(i, j + k));
                        const p1 = a[0] && !a[1] && a[2] && a[3] && a[4] && !a[5] && a[6] && !a[7] && !a[8] && !a[9] && !a[10];
                        const p2 = !a[0] && !a[1] && !a[2] && !a[3] && a[4] && !a[5] && a[6] && a[7] && a[8] && !a[9] && a[10];
                        if (p1 || p2) score += 40;
                    }
                }
            };
            checkFinderPattern((r, c) => m[r][c]);
            checkFinderPattern((c, r) => m[r][c]);

            let darkCount = 0;
            for (let r = 0; r < size; r += 1) {
                for (let c = 0; c < size; c += 1) {
                    if (m[r][c]) darkCount += 1;
                }
            }
            const pct = (darkCount * 100) / (size * size);
            const k = Math.min(Math.floor(Math.abs(pct - 50) / 5), 10);
            score += k * 10;
            return score;
        };

        let bestMatrix = null;
        let bestScore = Infinity;
        for (let mask = 0; mask < 8; mask += 1) {
            const candidate = applyMaskAndFormat(modules, mask);
            const score = penaltyScore(candidate);
            if (score < bestScore) {
                bestScore = score;
                bestMatrix = candidate;
            }
        }
        return bestMatrix;
    }

    function renderQrSvg(text) {
        const matrix = buildQrMatrix(text);
        if (!matrix) {
            return '<div class="empty-box">QR payload too long</div>';
        }
        const quiet = 4;
        const size = matrix.length + quiet * 2;
        const rects = [];
        for (let r = 0; r < matrix.length; r += 1) {
            for (let c = 0; c < matrix.length; c += 1) {
                if (matrix[r][c]) {
                    rects.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
                }
            }
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="UPI Payment QR Code"><rect width="${size}" height="${size}" fill="#ffffff"/><path d="${rects.join('')}" fill="#17243b"/></svg>`;
    }

    function buildUpiLink(db, invoice) {
        const settings = db.settings || { upi_id: 'akhileshhotel@upi', payee_name: APP_NAME };
        const pa = encodeURIComponent(settings.upi_id || 'akhileshhotel@upi');
        const pn = encodeURIComponent(settings.payee_name || APP_NAME);
        const am = Number(invoice.total_amount || 0).toFixed(2);
        const tn = encodeURIComponent(`Invoice ${invoice.invoice_number}`);
        return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
    }

    function defaultPaymentCode(method, invoice) {
        const suffix = String(invoice.invoice_number || '').split('-').pop() || randomHex(3).toUpperCase();
        if (method === 'UPI') return `UPI-${suffix}-${randomHex(2).toUpperCase()}`;
        if (method === 'Card') return `CARD-${suffix}`;
        if (method === 'Bank Transfer') return `NEFT-${suffix}`;
        return `CASH-${suffix}`;
    }

    function createSeedDb() {
        const now = new Date().toISOString();
        const seedRooms = [
            ['101', 'Standard', 2000],
            ['102', 'Standard', 2000],
            ['103', 'Standard', 2000],
            ['104', 'Standard', 2000],
            ['105', 'Standard', 2000],
            ['106', 'Standard', 2000],
            ['201', 'Deluxe', 3000],
            ['202', 'Deluxe', 3000],
            ['203', 'Deluxe', 3000],
            ['204', 'Deluxe', 3000],
            ['301', 'Suite', 4500],
            ['302', 'Suite', 4500]
        ].map(([room_number, room_type, price_per_night], idx) => ({
            id: idx + 1,
            room_number,
            room_type,
            price_per_night,
            status: 'active',
            created_at: now
        }));

        const seedMenu = [
            ['Veg Thali', 150],
            ['Paneer Sandwich', 120],
            ['Masala Chai', 30],
            ['Fresh Lime Soda', 60],
            ['Dal Rice', 110]
        ].map(([item_name, price], idx) => ({
            id: idx + 1,
            item_name,
            price,
            available: true,
            created_at: now
        }));

        return {
            nextIds: {
                admins: 1,
                login_attempts: 1,
                rooms: seedRooms.length + 1,
                customers: 1,
                bookings: 1,
                restaurant_items: seedMenu.length + 1,
                restaurant_orders: 1,
                invoices: 1
            },
            admins: [],
            login_attempts: [],
            rooms: seedRooms,
            customers: [],
            bookings: [],
            restaurant_items: seedMenu,
            restaurant_orders: [],
            invoices: [],
            settings: { ...DEFAULT_HOTEL_SETTINGS }
        };
    }

    function getHotelSettings(db) {
        const merged = {
            ...DEFAULT_HOTEL_SETTINGS,
            ...(db && db.settings ? db.settings : {})
        };
        if (merged.address === 'Main Road, City Center') {
            merged.address = DEFAULT_HOTEL_SETTINGS.address;
        }
        if (!merged.location_description) {
            merged.location_description = DEFAULT_HOTEL_SETTINGS.location_description;
        }
        if (!merged.career_objective) {
            merged.career_objective = DEFAULT_HOTEL_SETTINGS.career_objective;
        }
        return merged;
    }

    function getHotelInitials(name) {
        const words = String(name || 'AH').trim().split(/\s+/).filter(Boolean);
        if (words.length >= 2) {
            return (words[0][0] + words[1][0]).toUpperCase();
        }
        return String(name || 'AH').trim().slice(0, 2).toUpperCase() || 'AH';
    }

    function loadDb() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                const seed = createSeedDb();
                saveDb(seed);
                return seed;
            }
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.nextIds || !Array.isArray(parsed.rooms)) {
                throw new Error('Invalid store');
            }
            parsed.settings = getHotelSettings(parsed);
            return parsed;
        } catch (_) {
            const seed = createSeedDb();
            saveDb(seed);
            return seed;
        }
    }

    function saveDb(db) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }

    function getSession() {
        try {
            const raw = localStorage.getItem(SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function setSession(session) {
        if (session) {
            localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        } else {
            localStorage.removeItem(SESSION_KEY);
        }
    }

    function getCurrentAdmin(db) {
        const session = getSession();
        if (!session || !session.adminId) return null;
        return db.admins.find((a) => a.id === session.adminId) || null;
    }

    function setFlash(type, message) {
        uiState.flash = { type, message };
        try {
            sessionStorage.setItem(FLASH_KEY, JSON.stringify(uiState.flash));
        } catch (_) {
            // In-memory fallback already set.
        }
    }

    function consumeFlash() {
        let current = uiState.flash;
        uiState.flash = null;
        try {
            const raw = sessionStorage.getItem(FLASH_KEY);
            if (raw) {
                sessionStorage.removeItem(FLASH_KEY);
                if (!current) current = JSON.parse(raw);
            }
        } catch (_) {
            // Ignore storage errors.
        }
        return current;
    }

    function isLoginStandalonePage() {
        return Boolean(document.body && document.body.getAttribute('data-page') === 'login');
    }

    function getRememberedUsername() {
        try {
            return localStorage.getItem(REMEMBER_USER_KEY) || '';
        } catch (_) {
            return '';
        }
    }

    function setRememberedUsername(username) {
        try {
            if (username) {
                localStorage.setItem(REMEMBER_USER_KEY, username);
            } else {
                localStorage.removeItem(REMEMBER_USER_KEY);
            }
        } catch (_) {
            // Ignore storage errors.
        }
    }

    function goAfterLogin() {
        if (isLoginStandalonePage()) {
            window.location.href = 'index.html#dashboard';
        } else {
            navigate('dashboard');
        }
    }

    function goAfterLogout() {
        if (!isLoginStandalonePage()) {
            window.location.href = 'login.html';
        } else {
            uiState.authTab = 'login';
            render();
        }
    }

    function getCurrentRoute() {
        const hash = window.location.hash.replace(/^#/, '').trim();
        return hash || 'dashboard';
    }

    function navigate(route) {
        if (window.location.hash !== `#${route}`) {
            window.location.hash = route;
        } else {
            render();
        }
    }

    function renderFlash(flash) {
        if (!flash) return '';
        const cls = flash.type === 'success' ? 'success' : 'error';
        return `<div class="alert ${cls}">${escapeHtml(flash.message)}</div>`;
    }

    function renderSetupPage(db, flash) {
        const done = db.admins.length > 0;
        const alertHtml = flash
            ? renderFlash(flash)
            : (done ? '<div class="alert success">An administrator account already exists. Sign in below to continue.</div>' : '');

        return `
            <div class="login-body">
                <div class="login-wrap">
                    <div class="login-brand">
                        <span class="brand-mark large">AH</span>
                        <div><strong>Akhilesh</strong><small>HOTEL MANAGEMENT</small></div>
                    </div>
                    <div class="login-card">
                        <div class="eyebrow">INITIAL SETUP</div>
                        <h1>Create admin account</h1>
                        ${alertHtml}
                        ${!done ? `
                            <form id="setup-form">
                                <label>Username
                                    <input name="username" required minlength="4" maxlength="50" autocomplete="username" autofocus>
                                </label>
                                <label>Password (minimum 12 characters)
                                    <input type="password" name="password" required minlength="12" autocomplete="new-password">
                                </label>
                                <label>Confirm password
                                    <input type="password" name="confirm_password" required minlength="12" autocomplete="new-password">
                                </label>
                                <button class="btn primary full" type="submit">Create administrator →</button>
                            </form>
                            <p class="login-help">
                                Want to explore right away?
                                <button type="button" id="demo-admin-btn">Use demo admin (admin / Admin@123456)</button>
                            </p>
                        ` : ''}
                        <p class="login-help"><a href="#login">Go to admin login</a></p>
                    </div>
                    <div class="login-copy">© ${new Date().getFullYear()} ${escapeHtml(APP_NAME)}</div>
                </div>
            </div>
        `;
    }

    function renderLoginPage(db, flash) {
        const hotel = getHotelSettings(db);
        const brandInitials = escapeHtml(getHotelInitials(hotel.hotel_name));
        const activeTab = uiState.authTab || 'login';
        const rememberedUser = getRememberedUsername();

        return `
            <div class="login-body">
                <div class="login-wrap">
                    <div class="login-brand">
                        <span class="brand-mark large">${brandInitials}</span>
                        <div>
                            <strong>${escapeHtml(hotel.hotel_name)}</strong>
                            <small>${escapeHtml(hotel.tagline || 'HOTEL MANAGEMENT')}</small>
                        </div>
                    </div>
                    ${hotel.address ? `<div class="login-sub-location">📍 ${escapeHtml(hotel.address)}</div>` : ''}
                    <div class="login-card" style="margin-top:16px;">
                        <div class="login-tabs">
                            <button type="button" class="login-tab ${activeTab === 'login' ? 'active' : ''} js-auth-tab" data-tab="login">Sign in</button>
                            <button type="button" class="login-tab ${activeTab === 'register' ? 'active' : ''} js-auth-tab" data-tab="register">Create account</button>
                            <button type="button" class="login-tab ${activeTab === 'reset' ? 'active' : ''} js-auth-tab" data-tab="reset">Reset password</button>
                        </div>
                        ${renderFlash(flash)}

                        ${activeTab === 'login' ? `
                            <div class="eyebrow">WELCOME BACK</div>
                            <h1>Admin sign in</h1>
                            <p class="muted">Sign in to manage rooms, bookings, restaurant &amp; billing.</p>
                            <form id="login-form" autocomplete="on">
                                <label>Username
                                    <input name="username" value="${escapeHtml(rememberedUser)}" required maxlength="50" autocomplete="username" autofocus>
                                </label>
                                <label>Password
                                    <div class="pw-field">
                                        <input type="password" name="password" required autocomplete="current-password">
                                        <button type="button" class="pw-toggle js-toggle-pw" aria-label="Show password">Show</button>
                                    </div>
                                </label>
                                <div class="login-row">
                                    <label class="remember-check">
                                        <input type="checkbox" name="remember" ${rememberedUser ? 'checked' : ''}> Remember username
                                    </label>
                                    <button type="button" class="text-link js-auth-tab" data-tab="reset">Forgot password?</button>
                                </div>
                                <button class="btn primary full" type="submit">Sign in <span>→</span></button>
                            </form>
                            <p class="login-help">
                                Demo login: <strong>admin</strong> / <strong>Admin@123456</strong> ·
                                <button type="button" id="demo-admin-btn">Quick demo sign in</button> ·
                                <button type="button" id="reset-db-btn">Reset demo data</button>
                            </p>
                        ` : ''}

                        ${activeTab === 'register' ? `
                            <div class="eyebrow">NEW ADMINISTRATOR</div>
                            <h1>Create account</h1>
                            <p class="muted">Register a new admin login for this browser.</p>
                            <form id="register-form" autocomplete="off">
                                <label>Username
                                    <input name="username" required minlength="4" maxlength="50" placeholder="e.g. manager01" autofocus>
                                </label>
                                <label>Password (minimum 12 characters)
                                    <div class="pw-field">
                                        <input type="password" name="password" required minlength="12" autocomplete="new-password">
                                        <button type="button" class="pw-toggle js-toggle-pw" aria-label="Show password">Show</button>
                                    </div>
                                </label>
                                <label>Confirm password
                                    <div class="pw-field">
                                        <input type="password" name="confirm_password" required minlength="12" autocomplete="new-password">
                                        <button type="button" class="pw-toggle js-toggle-pw" aria-label="Show password">Show</button>
                                    </div>
                                </label>
                                <button class="btn primary full" type="submit">Create account <span>→</span></button>
                            </form>
                            <p class="login-help">
                                Already have an account? <button type="button" class="js-auth-tab" data-tab="login">Back to sign in</button>
                            </p>
                        ` : ''}

                        ${activeTab === 'reset' ? `
                            <div class="eyebrow">ACCOUNT RECOVERY</div>
                            <h1>Reset password</h1>
                            <p class="muted">Set a new password for an existing admin username.</p>
                            <form id="reset-password-form" autocomplete="off">
                                <label>Existing username
                                    <input name="username" value="${escapeHtml(rememberedUser || 'admin')}" required maxlength="50" autofocus>
                                </label>
                                <label>New password (minimum 12 characters)
                                    <div class="pw-field">
                                        <input type="password" name="password" required minlength="12" autocomplete="new-password">
                                        <button type="button" class="pw-toggle js-toggle-pw" aria-label="Show password">Show</button>
                                    </div>
                                </label>
                                <label>Confirm new password
                                    <div class="pw-field">
                                        <input type="password" name="confirm_password" required minlength="12" autocomplete="new-password">
                                        <button type="button" class="pw-toggle js-toggle-pw" aria-label="Show password">Show</button>
                                    </div>
                                </label>
                                <button class="btn primary full" type="submit">Update password <span>→</span></button>
                            </form>
                            <p class="login-help">
                                Remembered it? <button type="button" class="js-auth-tab" data-tab="login">Back to sign in</button> ·
                                <button type="button" id="reset-db-btn">Reset demo data</button>
                            </p>
                        ` : ''}
                    </div>
                    <div class="login-copy">© ${new Date().getFullYear()} ${escapeHtml(hotel.hotel_name)}</div>
                </div>
            </div>
        `;
    }

    function syncStandaloneLoginDom(db, flash) {
        const hotel = getHotelSettings(db);
        const activeTab = uiState.authTab || 'login';
        const rememberedUser = getRememberedUsername();

        const setText = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };

        setText('hero-initials', getHotelInitials(hotel.hotel_name));
        setText('hero-hotel-name', hotel.hotel_name);
        setText('hero-tagline', hotel.tagline || 'HOTEL MANAGEMENT');
        setText('hero-location-pill', `📍 ${hotel.address || 'Roopena Agrahara, Bommanahalli, Bangalore'}`);
        setText('hero-career-text', hotel.career_objective || DEFAULT_HOTEL_SETTINGS.career_objective);
        setText('hero-address-foot', hotel.location_description || DEFAULT_HOTEL_SETTINGS.location_description);
        setText('login-footer-copy', `© ${new Date().getFullYear()} ${hotel.hotel_name}`);

        const alertEl = document.getElementById('auth-alert');
        if (alertEl) {
            alertEl.innerHTML = renderFlash(flash);
        }

        const loginUsername = document.getElementById('login-username');
        const loginRemember = document.getElementById('login-remember');
        if (loginUsername && !loginUsername.value && rememberedUser) {
            loginUsername.value = rememberedUser;
        }
        if (loginRemember) {
            loginRemember.checked = Boolean(rememberedUser);
        }
        const resetUsername = document.getElementById('reset-username');
        if (resetUsername && rememberedUser) {
            resetUsername.value = rememberedUser;
        }

        document.querySelectorAll('.js-auth-tab[data-tab]').forEach((btn) => {
            if (btn.closest('.login-tabs')) {
                btn.classList.toggle('active', btn.getAttribute('data-tab') === activeTab);
            }
        });

        const panels = {
            login: document.getElementById('panel-login'),
            register: document.getElementById('panel-register'),
            reset: document.getElementById('panel-reset')
        };
        Object.entries(panels).forEach(([key, el]) => {
            if (el) el.classList.toggle('hidden', key !== activeTab);
        });
    }

    function renderDashboard(db, admin) {
        const today = toLocalDateStr();
        const activeRooms = db.rooms.filter((r) => r.status === 'active').length;
        const liveBookings = db.bookings.filter((b) => b.status === 'booked' || b.status === 'checked_in').length;
        const guestsCount = db.customers.length;
        const paidRevenue = db.invoices
            .filter((i) => i.payment_status === 'paid')
            .reduce((sum, i) => sum + Number(i.total_amount || 0), 0);
        const unpaidInvoices = db.invoices.filter((i) => i.payment_status === 'unpaid');
        const unpaidAmount = unpaidInvoices.reduce((sum, i) => sum + Number(i.total_amount || 0), 0);
        const inHouse = db.bookings.filter((b) => b.status === 'checked_in').length;
        const arrivals = db.bookings.filter((b) => b.check_in === today && b.status === 'booked').length;
        const departures = db.bookings.filter((b) => b.check_out === today && b.status === 'checked_in').length;

        const customerMap = new Map(db.customers.map((c) => [c.id, c]));
        const roomMap = new Map(db.rooms.map((r) => [r.id, r]));
        const hotel = getHotelSettings(db);
        const recent = [...db.bookings]
            .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '') || b.id - a.id)
            .slice(0, 7);

        return `
            <div class="welcome-row">
                <div>
                    <h2>Good day, ${escapeHtml(admin.username)} 👋</h2>
                    <p class="muted">Here is what is happening at your hotel today.</p>
                </div>
                <a class="btn primary" href="#bookings" id="dash-new-booking-btn">＋ New booking</a>
            </div>
            <div class="stats-grid five-col">
                <a class="stat-card stat-link" href="#rooms"><div class="stat-top"><span class="stat-icon indigo">▤</span><span class="stat-caption">ACTIVE ROOMS</span></div><strong>${activeRooms}</strong><small>Rooms in inventory</small></a>
                <a class="stat-card stat-link" href="#bookings"><div class="stat-top"><span class="stat-icon blue">▣</span><span class="stat-caption">LIVE BOOKINGS</span></div><strong>${liveBookings}</strong><small>Booked or checked in</small></a>
                <a class="stat-card stat-link" href="#customers"><div class="stat-top"><span class="stat-icon green">♙</span><span class="stat-caption">CUSTOMERS</span></div><strong>${guestsCount}</strong><small>Registered guests</small></a>
                <a class="stat-card stat-link" href="#reports"><div class="stat-top"><span class="stat-icon orange">₹</span><span class="stat-caption">PAID REVENUE</span></div><strong>${money(paidRevenue)}</strong><small>All paid invoices</small></a>
                <a class="stat-card stat-link" href="#billing"><div class="stat-top"><span class="stat-icon red">⏳</span><span class="stat-caption">PENDING BILLS</span></div><strong>${money(unpaidAmount)}</strong><small>${unpaidInvoices.length} unpaid invoice${unpaidInvoices.length === 1 ? '' : 's'}</small></a>
            </div>
            <div class="quick-grid">
                <div class="panel">
                    <div class="panel-heading"><div><h3>Today's operations</h3><p class="muted">Arrival and departure overview</p></div><span class="soft-pill">TODAY</span></div>
                    <div class="operation-row"><span class="op-symbol green-bg">↘</span><div><strong>Expected arrivals</strong><small>Guests due to check in today</small></div><b>${arrivals}</b></div>
                    <div class="operation-row"><span class="op-symbol blue-bg">↗</span><div><strong>Expected departures</strong><small>Guests due to check out today</small></div><b>${departures}</b></div>
                    <div class="operation-row"><span class="op-symbol orange-bg">⌂</span><div><strong>Guests in house</strong><small>Currently checked-in bookings</small></div><b>${inHouse}</b></div>
                </div>
                <div class="panel shortcut-panel">
                    <div class="panel-heading"><div><h3>Quick actions</h3><p class="muted">Jump into a task</p></div></div>
                    <a class="shortcut" href="#rooms"><span class="shortcut-icon">▤</span><span><strong>Manage rooms</strong><small>Add a room or update its rate</small></span><b>→</b></a>
                    <a class="shortcut" href="#customers"><span class="shortcut-icon">♙</span><span><strong>Add customer</strong><small>Save guest contact details</small></span><b>→</b></a>
                    <a class="shortcut" href="#restaurant"><span class="shortcut-icon">♨</span><span><strong>Restaurant orders</strong><small>Manage menu and guest orders</small></span><b>→</b></a>
                </div>
            </div>
            <div class="quick-grid">
                <div class="panel">
                    <div class="panel-heading">
                        <div><h3>Location &amp; connectivity</h3><p class="muted">${escapeHtml(hotel.address)}</p></div>
                        <a class="text-link" href="#career_location">Open →</a>
                    </div>
                    <p class="muted">${escapeHtml(hotel.location_description)}</p>
                </div>
                <div class="panel">
                    <div class="panel-heading">
                        <div><h3>Career objective</h3><p class="muted">Hospitality mission &amp; service goal</p></div>
                        <a class="text-link" href="#career_location">Open →</a>
                    </div>
                    <p class="muted">${escapeHtml(hotel.career_objective)}</p>
                </div>
            </div>
            <div class="panel table-panel">
                <div class="panel-heading"><div><h3>Recent bookings</h3><p class="muted">Latest reservations in your hotel</p></div><a class="text-link" href="#bookings">View all →</a></div>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>GUEST</th><th>ROOM</th><th>STAY</th><th>RATE / NIGHT</th><th>STATUS</th></tr></thead>
                        <tbody>
                            ${recent.length === 0 ? '<tr><td colspan="5" class="empty">No bookings yet. Create your first booking to get started.</td></tr>' : recent.map((row) => {
                                const cust = customerMap.get(row.customer_id);
                                const room = roomMap.get(row.room_id);
                                return `<tr>
                                    <td><strong>${escapeHtml(cust ? cust.full_name : 'Guest')}</strong><small class="cell-sub">Booking #${row.id} · ${escapeHtml(bookingTypeLabel(row.booking_type))}</small></td>
                                    <td>Room ${escapeHtml(room ? room.room_number : '?')}</td>
                                    <td>${escapeHtml(formatDateShort(row.check_in))} – ${escapeHtml(formatDateMedium(row.check_out))}</td>
                                    <td>${money(row.nightly_rate)}</td>
                                    <td><span class="badge ${escapeHtml(row.status)}">${escapeHtml(statusLabel(row.status))}</span></td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function renderRooms(db) {
        const occupiedRoomIds = new Set(
            db.bookings.filter((b) => b.status === 'checked_in').map((b) => b.room_id)
        );
        const rooms = [...db.rooms].sort((a, b) => String(a.room_number).localeCompare(String(b.room_number), undefined, { numeric: true }));
        const activeCount = rooms.filter((r) => r.status === 'active').length;
        const maintenanceCount = rooms.filter((r) => r.status === 'maintenance').length;

        return `
            <div class="page-intro">
                <div><h2>Your room inventory</h2><p class="muted">Add rooms, set nightly prices and mark rooms under maintenance.</p></div>
                <span class="soft-pill">${rooms.length} TOTAL ROOMS</span>
            </div>
            <div class="content-grid two-col">
                <div class="panel">
                    <div class="panel-heading"><div><h3>Add a room</h3><p class="muted">Create a new room in your inventory.</p></div></div>
                    <form id="add-room-form" class="form-grid">
                        <label>Room number<input name="room_number" placeholder="e.g. 205" maxlength="20" required></label>
                        <label>Room type
                            <select name="room_type">
                                <option>Standard</option>
                                <option>Deluxe</option>
                                <option>Suite</option>
                                <option>Family</option>
                                <option>Single</option>
                            </select>
                        </label>
                        <label class="span-2">Price per night (₹)<input type="number" name="price_per_night" min="1" step="0.01" value="${DEFAULT_ROOM_PRICES.Standard}" placeholder="2000" required></label>
                        <div class="span-2"><button class="btn primary" type="submit">＋ Add room</button></div>
                    </form>
                </div>
                <div class="panel room-summary">
                    <div class="panel-heading"><div><h3>Room status</h3><p class="muted">Current inventory summary</p></div></div>
                    <div class="summary-number">${rooms.length}</div>
                    <div class="muted">Total registered rooms</div>
                    <div class="summary-line"><span><i class="legend-dot available"></i> Active</span><strong>${activeCount}</strong></div>
                    <div class="summary-line"><span><i class="legend-dot maintenance"></i> Maintenance</span><strong>${maintenanceCount}</strong></div>
                </div>
            </div>
            <div class="panel table-panel">
                <div class="panel-heading"><div><h3>All rooms</h3><p class="muted">Update any room using the edit fields.</p></div></div>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>ROOM</th><th>TYPE</th><th>PRICE / NIGHT</th><th>CURRENT STAY</th><th>STATUS</th><th>UPDATE</th></tr></thead>
                        <tbody>
                            ${rooms.length === 0 ? '<tr><td colspan="6" class="empty">No rooms added yet.</td></tr>' : rooms.map((r) => `
                                <tr data-room-id="${r.id}">
                                    <td><input class="table-input" data-field="room_number" value="${escapeHtml(r.room_number)}" maxlength="20" required></td>
                                    <td><input class="table-input" data-field="room_type" value="${escapeHtml(r.room_type)}" maxlength="60" required></td>
                                    <td><input class="table-input short" type="number" data-field="price_per_night" min="1" step="0.01" value="${escapeHtml(Number(r.price_per_night).toFixed(2))}" required></td>
                                    <td>${occupiedRoomIds.has(r.id) ? '<span class="badge checked_in">Occupied</span>' : '<span class="muted">—</span>'}</td>
                                    <td>
                                        <select class="table-select" data-field="status">
                                            <option value="active" ${r.status === 'active' ? 'selected' : ''}>Active</option>
                                            <option value="maintenance" ${r.status === 'maintenance' ? 'selected' : ''}>Maintenance</option>
                                        </select>
                                    </td>
                                    <td><button class="btn small secondary js-save-room" type="button" data-room-id="${r.id}">Save</button></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function renderBookings(db) {
        const today = toLocalDateStr();
        const tomorrow = addDays(today, 1);
        const activeRooms = db.rooms
            .filter((r) => r.status === 'active')
            .sort((a, b) => String(a.room_number).localeCompare(String(b.room_number), undefined, { numeric: true }));
        const customerMap = new Map(db.customers.map((c) => [c.id, c]));
        const roomMap = new Map(db.rooms.map((r) => [r.id, r]));
        const activeFilter = uiState.bookingFilter || 'all';
        const allBookings = [...db.bookings]
            .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '') || b.id - a.id);
        const bookings = (activeFilter === 'all'
            ? allBookings
            : allBookings.filter((b) => bookingTypeKey(b.booking_type) === activeFilter)
        ).slice(0, 150);

        return `
            <div class="page-intro">
                <div><h2>Reservations &amp; walk-ins</h2><p class="muted">Create a walk-in, direct reservation, or reservation app booking and track its progress.</p></div>
                <span class="soft-pill">${bookings.length} SHOWN BOOKINGS</span>
            </div>
            <div class="panel" id="new-booking">
                <div class="panel-heading"><div><h3>New booking</h3><p class="muted">Guest details, booking type, and stay information.</p></div><span class="soft-pill">NEW RESERVATION</span></div>
                <form id="new-booking-form" class="form-grid booking-form">
                    <label>Guest full name<input name="guest_name" maxlength="120" required placeholder="Enter guest name"></label>
                    <label>Phone number<input name="phone" maxlength="30" required placeholder="+91 ..."></label>
                    <label>Email address<input name="email" type="email" maxlength="190" placeholder="guest@example.com"></label>
                    <label>Room
                        <select name="room_id" required>
                            <option value="">Select a room</option>
                            ${activeRooms.map((r) => `<option value="${r.id}">Room ${escapeHtml(r.room_number)} · ${escapeHtml(r.room_type)}</option>`).join('')}
                        </select>
                    </label>
                    <label>Booking type
                        <select name="booking_type">
                            <option value="reservation">Reservation (Direct)</option>
                            <option value="walk_in">Walk-in</option>
                            <option value="reservation_app">Reservation App</option>
                        </select>
                    </label>
                    <label>Initial status
                        <select name="initial_status">
                            <option value="booked">Booked</option>
                            <option value="checked_in">Checked in (Immediate)</option>
                        </select>
                    </label>
                    <label>Check-in<input type="date" name="check_in" min="${today}" value="${today}" required></label>
                    <label>Check-out<input type="date" name="check_out" min="${tomorrow}" value="${tomorrow}" required></label>
                    <label class="span-2">Notes (optional)<textarea name="notes" rows="2" maxlength="500" placeholder="Special requests or booking notes"></textarea></label>
                    <div class="span-2 price-preview" id="booking-price-preview">
                        <span>Select a room and stay dates to calculate the automatic room price.</span>
                        <strong>—</strong>
                    </div>
                    <div class="span-2 form-end">
                        <small class="muted">The room's current nightly rate and total stay price are calculated automatically.</small>
                        <button class="btn primary" type="submit">Create booking →</button>
                    </div>
                </form>
            </div>
            <div class="panel table-panel">
                <div class="panel-heading">
                    <div><h3>Booking register</h3><p class="muted">Most recent 150 bookings across walk-ins, reservations, and app bookings.</p></div>
                    <div class="filter-pills">
                        ${[
                            ['all', 'All'],
                            ['walk_in', 'Walk-in'],
                            ['reservation', 'Reservation'],
                            ['reservation_app', 'Reservation App']
                        ].map(([key, label]) => `<button type="button" class="filter-pill ${activeFilter === key ? 'active' : ''} js-booking-filter" data-filter="${key}">${label}</button>`).join('')}
                    </div>
                </div>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>BOOKING</th><th>GUEST</th><th>TYPE</th><th>ROOM</th><th>CHECK-IN</th><th>CHECK-OUT</th><th>STATUS</th></tr></thead>
                        <tbody>
                            ${bookings.length === 0 ? '<tr><td colspan="7" class="empty">No bookings available.</td></tr>' : bookings.map((b) => {
                                const cust = customerMap.get(b.customer_id);
                                const room = roomMap.get(b.room_id);
                                const typeKey = bookingTypeKey(b.booking_type);
                                const nights = Math.max(1, diffDays(b.check_in, b.check_out));
                                const stayTotal = nights * Number(b.nightly_rate || 0);
                                return `<tr>
                                    <td><strong>#${b.id}</strong><small class="cell-sub">${money(b.nightly_rate)}/night · ${nights}n = ${money(stayTotal)}</small></td>
                                    <td><strong>${escapeHtml(cust ? cust.full_name : 'Guest')}</strong><small class="cell-sub">${escapeHtml(cust ? cust.phone : '')}</small></td>
                                    <td><span class="badge ${typeKey}">${escapeHtml(bookingTypeLabel(typeKey))}</span></td>
                                    <td>Room ${escapeHtml(room ? room.room_number : '?')}<small class="cell-sub">${escapeHtml(room ? room.room_type : '')}</small></td>
                                    <td>${escapeHtml(formatDateMedium(b.check_in))}</td>
                                    <td>${escapeHtml(formatDateMedium(b.check_out))}</td>
                                    <td><span class="badge ${escapeHtml(b.status)}">${escapeHtml(statusLabel(b.status))}</span></td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function renderCustomers(db) {
        const q = uiState.customerSearch.trim().toLowerCase();
        const bookingCounts = new Map();
        for (const b of db.bookings) {
            bookingCounts.set(b.customer_id, (bookingCounts.get(b.customer_id) || 0) + 1);
        }

        let customers = [...db.customers]
            .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '') || b.id - a.id);

        if (q) {
            customers = customers.filter((c) =>
                (c.full_name || '').toLowerCase().includes(q)
                || (c.phone || '').toLowerCase().includes(q)
                || (c.email || '').toLowerCase().includes(q)
            );
        } else {
            customers = customers.slice(0, 200);
        }

        return `
            <div class="content-grid two-col">
                <div class="panel">
                    <div class="panel-heading"><div><h3>Add customer</h3><p class="muted">Save guest contact information.</p></div></div>
                    <form id="add-customer-form" class="form-grid">
                        <label class="span-2">Full name<input name="full_name" maxlength="120" placeholder="Guest full name" required></label>
                        <label>Phone number<input name="phone" maxlength="30" placeholder="+91 ..." required></label>
                        <label>Email address<input type="email" name="email" maxlength="190" placeholder="guest@example.com"></label>
                        <div class="span-2"><button class="btn primary" type="submit">＋ Save customer</button></div>
                    </form>
                </div>
                <div class="panel customer-callout">
                    <span class="callout-icon">♙</span>
                    <h3>Guest directory</h3>
                    <p>All guest records are stored locally in your browser and can be reused when making a booking.</p>
                    <strong>${customers.length} <small>matching records</small></strong>
                </div>
            </div>
            <div class="panel table-panel">
                <div class="panel-heading">
                    <div><h3>Customers</h3><p class="muted">Search by guest name, phone or email.</p></div>
                    <form id="customer-search-form" class="search-form">
                        <input name="q" value="${escapeHtml(uiState.customerSearch)}" placeholder="Search customers">
                        <button class="btn secondary" type="submit">Search</button>
                        ${uiState.customerSearch !== '' ? '<button class="text-link" type="button" id="clear-customer-search">Clear</button>' : ''}
                    </form>
                </div>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>GUEST</th><th>PHONE</th><th>EMAIL</th><th>BOOKINGS</th><th>REGISTERED</th></tr></thead>
                        <tbody>
                            ${customers.length === 0 ? '<tr><td colspan="5" class="empty">No customer records found.</td></tr>' : customers.map((c) => `
                                <tr>
                                    <td><strong>${escapeHtml(c.full_name)}</strong></td>
                                    <td>${escapeHtml(c.phone)}</td>
                                    <td>${escapeHtml(c.email || '—')}</td>
                                    <td>${bookingCounts.get(c.id) || 0}</td>
                                    <td>${escapeHtml(formatDateMedium(c.created_at))}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function renderCheckinCheckout(db) {
        const customerMap = new Map(db.customers.map((c) => [c.id, c]));
        const roomMap = new Map(db.rooms.map((r) => [r.id, r]));
        const rows = db.bookings
            .filter((b) => b.status === 'booked' || b.status === 'checked_in')
            .sort((a, b) => {
                const rankA = a.status === 'checked_in' ? 0 : 1;
                const rankB = b.status === 'checked_in' ? 0 : 1;
                if (rankA !== rankB) return rankA - rankB;
                return (a.check_in || '').localeCompare(b.check_in || '');
            });

        return `
            <div class="page-intro">
                <div><h2>Guest arrivals &amp; departures</h2><p class="muted">Move a reservation through its stay lifecycle.</p></div>
                <span class="soft-pill">${rows.length} ACTIVE STAYS</span>
            </div>
            <div class="notice"><strong>Workflow:</strong> A reservation starts as <em>Booked</em>, changes to <em>Checked in</em> on arrival, and to <em>Checked out</em> on departure.</div>
            <div class="panel table-panel">
                <div class="panel-heading"><div><h3>Active reservations</h3><p class="muted">Bookings that still need arrival or departure processing.</p></div></div>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>GUEST</th><th>ROOM</th><th>ARRIVAL</th><th>DEPARTURE</th><th>STATUS</th><th>ACTION</th></tr></thead>
                        <tbody>
                            ${rows.length === 0 ? '<tr><td colspan="6" class="empty">There are no active reservations to process.</td></tr>' : rows.map((r) => {
                                const cust = customerMap.get(r.customer_id);
                                const room = roomMap.get(r.room_id);
                                return `<tr>
                                    <td><strong>${escapeHtml(cust ? cust.full_name : 'Guest')}</strong><small class="cell-sub">${escapeHtml(cust ? cust.phone : '')} · Booking #${r.id} · ${escapeHtml(bookingTypeLabel(r.booking_type))}</small></td>
                                    <td>Room ${escapeHtml(room ? room.room_number : '?')}</td>
                                    <td>${escapeHtml(formatDateMedium(r.check_in))}</td>
                                    <td>${escapeHtml(formatDateMedium(r.check_out))}</td>
                                    <td><span class="badge ${escapeHtml(r.status)}">${escapeHtml(statusLabel(r.status))}</span></td>
                                    <td>
                                        <div class="action-row">
                                            ${r.status === 'booked'
                                                ? `<button class="btn small primary js-booking-transition" data-booking-id="${r.id}" data-action="checkin" data-confirm="Check this guest in?">Check in</button>
                                                   <button class="btn small danger-ghost js-booking-transition" data-booking-id="${r.id}" data-action="cancel" data-confirm="Cancel this booking?">Cancel</button>`
                                                : `<button class="btn small primary js-booking-transition" data-booking-id="${r.id}" data-action="checkout" data-confirm="Check this guest out?">Check out</button>`}
                                        </div>
                                    </td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="panel">
                <div class="panel-heading"><div><h3>Need to create an invoice?</h3><p class="muted">Generate a bill after the guest's stay and restaurant charges are recorded.</p></div><a class="btn secondary" href="#billing">Open billing →</a></div>
            </div>
        `;
    }

    function renderRestaurant(db) {
        const customerMap = new Map(db.customers.map((c) => [c.id, c]));
        const roomMap = new Map(db.rooms.map((r) => [r.id, r]));
        const itemMap = new Map(db.restaurant_items.map((i) => [i.id, i]));

        const items = [...db.restaurant_items].sort((a, b) => {
            if (Boolean(a.available) !== Boolean(b.available)) return a.available ? -1 : 1;
            return String(a.item_name).localeCompare(String(b.item_name));
        });

        const activeBookings = db.bookings
            .filter((b) => b.status === 'booked' || b.status === 'checked_in')
            .sort((a, b) => b.id - a.id);

        const orders = [...db.restaurant_orders]
            .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '') || b.id - a.id)
            .slice(0, 100);

        return `
            <div class="content-grid two-col">
                <div class="panel">
                    <div class="panel-heading"><div><h3>Place a restaurant order</h3><p class="muted">Record food and beverage orders.</p></div></div>
                    <form id="restaurant-order-form" class="form-grid">
                        <label class="span-2">Link to booking (optional)
                            <select name="booking_id">
                                <option value="0">Walk-in / no booking</option>
                                ${activeBookings.map((b) => {
                                    const cust = customerMap.get(b.customer_id);
                                    const room = roomMap.get(b.room_id);
                                    return `<option value="${b.id}">#${b.id} · ${escapeHtml(cust ? cust.full_name : 'Guest')} · Room ${escapeHtml(room ? room.room_number : '?')}</option>`;
                                }).join('')}
                            </select>
                        </label>
                        <label class="span-2">Guest name (optional)<input name="customer_name" maxlength="120" placeholder="Auto-filled from booking or Walk-in guest"></label>
                        <label>Menu item
                            <select name="item_id" required>
                                <option value="">Select item</option>
                                ${items.filter((i) => i.available).map((i) => `<option value="${i.id}">${escapeHtml(i.item_name)} · ${money(i.price)}</option>`).join('')}
                            </select>
                        </label>
                        <label>Quantity<input type="number" name="quantity" min="1" max="100" value="1" required></label>
                        <div class="span-2"><button class="btn primary" type="submit">＋ Record order</button></div>
                    </form>
                </div>
                <div class="panel">
                    <div class="panel-heading"><div><h3>Add menu item</h3><p class="muted">Keep your restaurant menu up to date.</p></div></div>
                    <form id="add-menu-item-form" class="form-grid">
                        <label class="span-2">Item name<input name="item_name" maxlength="120" placeholder="e.g. Veg Thali" required></label>
                        <label class="span-2">Price (₹)<input type="number" name="price" min="1" step="0.01" required placeholder="150"></label>
                        <div class="span-2"><button class="btn secondary" type="submit">＋ Add menu item</button></div>
                    </form>
                    <div class="menu-list">
                        ${items.map((i) => `<div><span>${escapeHtml(i.item_name)}${!i.available ? ' (unavailable)' : ''}</span><strong>${money(i.price)}</strong></div>`).join('')}
                    </div>
                </div>
            </div>
            <div class="panel table-panel">
                <div class="panel-heading"><div><h3>Recent restaurant orders</h3><p class="muted">Latest 100 order records.</p></div></div>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>ORDER</th><th>GUEST</th><th>ITEM</th><th>QTY</th><th>AMOUNT</th><th>STATUS / ACTION</th></tr></thead>
                        <tbody>
                            ${orders.length === 0 ? '<tr><td colspan="6" class="empty">No restaurant orders recorded yet.</td></tr>' : orders.map((o) => {
                                const item = itemMap.get(o.item_id);
                                return `<tr>
                                    <td>#${o.id}<small class="cell-sub">${escapeHtml(formatDateTime(o.created_at))}</small></td>
                                    <td>${escapeHtml(o.customer_name)}${o.booking_id ? `<small class="cell-sub">Booking #${o.booking_id}</small>` : ''}</td>
                                    <td>${escapeHtml(item ? item.item_name : 'Item')}</td>
                                    <td>${o.quantity}</td>
                                    <td><strong>${money(o.subtotal)}</strong></td>
                                    <td>
                                        <span class="badge ${escapeHtml(o.status)}">${escapeHtml(statusLabel(o.status))}</span>
                                        ${o.status === 'ordered' ? `
                                            <div class="inline-form">
                                                <button class="mini-link js-order-action" type="button" data-order-id="${o.id}" data-action="serve">Mark served</button>
                                                <button class="mini-link danger-text js-order-action" type="button" data-order-id="${o.id}" data-action="cancel_order">Cancel</button>
                                            </div>
                                        ` : ''}
                                    </td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function renderPaymentModal(db, invoice) {
        const booking = db.bookings.find((b) => b.id === invoice.booking_id);
        const cust = booking ? db.customers.find((c) => c.id === booking.customer_id) : null;
        const room = booking ? db.rooms.find((r) => r.id === booking.room_id) : null;
        const method = uiState.payMethod || 'UPI';
        const upiLink = buildUpiLink(db, invoice);
        const suggestedCode = defaultPaymentCode(method, invoice);
        const settings = db.settings || { upi_id: 'akhileshhotel@upi', payee_name: APP_NAME };

        return `
            <div class="modal-backdrop" id="modal-backdrop">
                <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="pay-modal-title">
                    <div class="modal-header">
                        <div>
                            <div class="eyebrow">COLLECT PAYMENT</div>
                            <h3 id="pay-modal-title">Invoice ${escapeHtml(invoice.invoice_number)}</h3>
                        </div>
                        <button class="modal-close js-close-modal" type="button" aria-label="Close">✕</button>
                    </div>
                    <form id="confirm-payment-form" class="modal-body" data-invoice-id="${invoice.id}">
                        <div class="pay-summary-box">
                            <div>
                                <strong>${escapeHtml(cust ? cust.full_name : 'Guest')}</strong>
                                <small>Room ${escapeHtml(room ? room.room_number : '?')} · Booking #${invoice.booking_id}</small>
                            </div>
                            <div class="pay-amount-pill">
                                <span>AMOUNT DUE</span>
                                <strong>${money(invoice.total_amount)}</strong>
                            </div>
                        </div>

                        <div>
                            <div class="eyebrow" style="margin-bottom:8px;">PAYMENT METHOD</div>
                            <div class="pay-methods">
                                ${['UPI', 'Cash', 'Card', 'Bank Transfer'].map((m) => `
                                    <button type="button" class="pay-method-btn ${method === m ? 'active' : ''} js-select-pay-method" data-method="${escapeHtml(m)}">${escapeHtml(m === 'UPI' ? 'UPI / QR' : m)}</button>
                                `).join('')}
                            </div>
                        </div>

                        ${method === 'UPI' ? `
                            <div class="upi-box">
                                <div class="qr-frame">${renderQrSvg(upiLink)}</div>
                                <div class="upi-meta">
                                    <h4>Scan UPI QR to pay</h4>
                                    <p>Scan with Google Pay, PhonePe, Paytm, or BHIM to pay <strong>${escapeHtml(settings.payee_name)}</strong>.</p>
                                    <div class="code-chip">${escapeHtml(settings.upi_id)}</div>
                                    <div class="upi-actions">
                                        <a class="btn small primary" href="${escapeHtml(upiLink)}">Open UPI app</a>
                                        <button class="btn small secondary" type="button" id="copy-upi-link-btn" data-copy="${escapeHtml(upiLink)}">Copy UPI link</button>
                                    </div>
                                </div>
                            </div>
                        ` : ''}

                        <div class="form-grid">
                            <label class="span-2">Payment code / UTR / reference
                                <input name="payment_reference" value="${escapeHtml(suggestedCode)}" maxlength="60" required placeholder="e.g. UTR 412398765432 or CASH-001">
                            </label>
                        </div>

                        <div class="modal-actions">
                            <button class="btn secondary js-close-modal" type="button">Cancel</button>
                            <button class="btn primary" type="submit">✓ Confirm &amp; mark paid</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    }

    function renderReceiptModal(db, invoice) {
        const booking = db.bookings.find((b) => b.id === invoice.booking_id);
        const cust = booking ? db.customers.find((c) => c.id === booking.customer_id) : null;
        const room = booking ? db.rooms.find((r) => r.id === booking.room_id) : null;
        const nights = booking ? Math.max(1, diffDays(booking.check_in, booking.check_out)) : 1;
        const orders = db.restaurant_orders.filter((o) => o.booking_id === invoice.booking_id && o.status !== 'cancelled');
        const itemMap = new Map(db.restaurant_items.map((i) => [i.id, i]));
        const upiLink = buildUpiLink(db, invoice);
        const hotel = getHotelSettings(db);
        const hotelContacts = [hotel.phone, hotel.email].filter(Boolean).join(' · ');

        return `
            <div class="modal-backdrop" id="modal-backdrop">
                <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="receipt-modal-title">
                    <div class="modal-header">
                        <div>
                            <div class="eyebrow">${escapeHtml(hotel.hotel_name.toUpperCase())}</div>
                            <h3 id="receipt-modal-title">Invoice &amp; Payment Receipt</h3>
                            ${hotel.address || hotelContacts || hotel.gst_number ? `
                                <div class="cell-sub">
                                    ${escapeHtml(hotel.address)}${hotelContacts ? ` · ${escapeHtml(hotelContacts)}` : ''}${hotel.gst_number ? ` · GSTIN: ${escapeHtml(hotel.gst_number)}` : ''}
                                </div>
                            ` : ''}
                        </div>
                        <button class="modal-close js-close-modal" type="button" aria-label="Close">✕</button>
                    </div>
                    <div class="modal-body receipt-sheet">
                        <div class="receipt-head">
                            <div>
                                <strong>${escapeHtml(invoice.invoice_number)}</strong>
                                <div class="cell-sub">Issued ${escapeHtml(formatDateMedium(invoice.created_at))}</div>
                            </div>
                            <span class="badge ${escapeHtml(invoice.payment_status)}">${escapeHtml(statusLabel(invoice.payment_status))}</span>
                        </div>

                        <div class="receipt-meta-grid">
                            <div><span>GUEST</span><strong>${escapeHtml(cust ? cust.full_name : 'Guest')}</strong><div class="cell-sub">${escapeHtml(cust ? cust.phone : '')}</div></div>
                            <div><span>ROOM &amp; STAY</span><strong>Room ${escapeHtml(room ? room.room_number : '?')} (${escapeHtml(room ? room.room_type : '')})</strong><div class="cell-sub">${booking ? `${escapeHtml(formatDateShort(booking.check_in))} – ${escapeHtml(formatDateMedium(booking.check_out))}` : ''}</div></div>
                            <div><span>PAYMENT METHOD</span><strong>${escapeHtml(invoice.payment_method || (invoice.payment_status === 'paid' ? 'Manual' : 'Pending'))}</strong></div>
                            <div><span>PAYMENT CODE / REF</span><strong>${escapeHtml(invoice.payment_reference || '—')}</strong>${invoice.paid_at ? `<div class="cell-sub">Paid ${escapeHtml(formatDateTime(invoice.paid_at))}</div>` : ''}</div>
                        </div>

                        <table class="receipt-lines">
                            <thead><tr><th>DESCRIPTION</th><th>AMOUNT</th></tr></thead>
                            <tbody>
                                <tr>
                                    <td>Room stay (${nights} night${nights === 1 ? '' : 's'} × ${money(booking ? booking.nightly_rate : invoice.room_charges)})</td>
                                    <td>${money(invoice.room_charges)}</td>
                                </tr>
                                ${orders.map((o) => {
                                    const item = itemMap.get(o.item_id);
                                    return `<tr><td>Restaurant · ${escapeHtml(item ? item.item_name : 'Item')} × ${o.quantity}</td><td>${money(o.subtotal)}</td></tr>`;
                                }).join('')}
                                ${Number(invoice.extra_charges) > 0 ? `<tr><td>Extra charges</td><td>${money(invoice.extra_charges)}</td></tr>` : ''}
                                <tr class="receipt-total-row"><td>Total</td><td>${money(invoice.total_amount)}</td></tr>
                            </tbody>
                        </table>

                        ${invoice.payment_status === 'unpaid' ? `
                            <div class="upi-box no-print">
                                <div class="qr-frame">${renderQrSvg(upiLink)}</div>
                                <div class="upi-meta">
                                    <h4>UPI Payment Code</h4>
                                    <p>Guest can scan this QR code to pay <strong>${money(invoice.total_amount)}</strong> directly.</p>
                                    <div class="code-chip">${escapeHtml((db.settings || {}).upi_id || 'akhileshhotel@upi')}</div>
                                </div>
                            </div>
                        ` : ''}

                        <div class="modal-actions no-print">
                            <button class="btn secondary js-close-modal" type="button">Close</button>
                            ${invoice.payment_status === 'paid' ? `<button class="btn danger-ghost js-refund-payment" type="button" data-invoice-id="${invoice.id}">Cancel / Refund</button>` : ''}
                            ${invoice.payment_status === 'unpaid' ? `<button class="btn secondary js-open-pay-modal" type="button" data-invoice-id="${invoice.id}">Pay / Record</button>` : ''}
                            <button class="btn primary" type="button" id="print-receipt-btn">Print receipt</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function renderBilling(db) {
        const customerMap = new Map(db.customers.map((c) => [c.id, c]));
        const roomMap = new Map(db.rooms.map((r) => [r.id, r]));
        const bookingMap = new Map(db.bookings.map((b) => [b.id, b]));
        const invoicedBookingIds = new Set(db.invoices.map((i) => i.booking_id));
        const settings = db.settings || { upi_id: 'akhileshhotel@upi', payee_name: APP_NAME };

        const ready = db.bookings
            .filter((b) => (b.status === 'checked_in' || b.status === 'checked_out') && !invoicedBookingIds.has(b.id))
            .sort((a, b) => (a.check_out || '').localeCompare(b.check_out || ''));

        const invoices = [...db.invoices]
            .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '') || b.id - a.id)
            .slice(0, 150);

        const payModalInvoice = uiState.payModalInvoiceId
            ? db.invoices.find((i) => i.id === uiState.payModalInvoiceId && i.payment_status === 'unpaid')
            : null;
        const receiptModalInvoice = uiState.receiptModalInvoiceId
            ? db.invoices.find((i) => i.id === uiState.receiptModalInvoiceId)
            : null;

        return `
            <div class="content-grid two-col">
                <div class="panel">
                    <div class="panel-heading"><div><h3>Generate an invoice</h3><p class="muted">Create a bill for a checked-in or checked-out guest.</p></div></div>
                    ${ready.length > 0 ? `
                        <form id="generate-invoice-form" class="form-grid">
                            <label class="span-2">Booking
                                <select name="booking_id" required>
                                    <option value="">Choose a stay</option>
                                    ${ready.map((b) => {
                                        const cust = customerMap.get(b.customer_id);
                                        const room = roomMap.get(b.room_id);
                                        return `<option value="${b.id}">#${b.id} · ${escapeHtml(cust ? cust.full_name : 'Guest')} · Room ${escapeHtml(room ? room.room_number : '?')} · ${escapeHtml(formatDateShort(b.check_in))}–${escapeHtml(formatDateMedium(b.check_out))}</option>`;
                                    }).join('')}
                                </select>
                            </label>
                            <label class="span-2">Extra charges (₹)<input type="number" name="extra_charges" min="0" step="0.01" value="0"></label>
                            <div class="span-2"><button class="btn primary" type="submit">Generate invoice →</button></div>
                        </form>
                    ` : '<div class="empty-box">No eligible stays awaiting an invoice. A guest must be checked in or checked out first.</div>'}
                </div>
                <div class="panel bill-note">
                    <span class="callout-icon">₹</span>
                    <h3>Invoice &amp; UPI payment code</h3>
                    <p>Room charges are calculated from booked nights and the saved nightly rate, plus non-cancelled restaurant orders and extra charges. Generate a scannable UPI QR code or record Cash, Card, or Bank Transfer payment references.</p>
                    <form id="upi-settings-form" class="upi-settings-bar">
                        <label>Hotel UPI ID<input name="upi_id" value="${escapeHtml(settings.upi_id)}" maxlength="80" placeholder="yourhotel@upi" required></label>
                        <label>Payee name<input name="payee_name" value="${escapeHtml(settings.payee_name)}" maxlength="80" placeholder="Hotel name" required></label>
                        <button class="btn secondary small" type="submit">Save UPI</button>
                    </form>
                </div>
            </div>
            <div class="panel table-panel">
                <div class="panel-heading"><div><h3>Invoice register</h3><p class="muted">Latest invoices, UPI QR codes, and payment status.</p></div></div>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>INVOICE</th><th>GUEST / ROOM</th><th>ROOM</th><th>RESTAURANT</th><th>TOTAL</th><th>PAYMENT</th></tr></thead>
                        <tbody>
                            ${invoices.length === 0 ? '<tr><td colspan="6" class="empty">No invoices generated yet.</td></tr>' : invoices.map((inv) => {
                                const b = bookingMap.get(inv.booking_id);
                                const cust = b ? customerMap.get(b.customer_id) : null;
                                const room = b ? roomMap.get(b.room_id) : null;
                                return `<tr>
                                    <td><strong>${escapeHtml(inv.invoice_number)}</strong><small class="cell-sub">Booking #${inv.booking_id} · ${escapeHtml(formatDateMedium(inv.created_at))}</small></td>
                                    <td>${escapeHtml(cust ? cust.full_name : 'Guest')}<small class="cell-sub">Room ${escapeHtml(room ? room.room_number : '?')}</small></td>
                                    <td>${money(inv.room_charges)}</td>
                                    <td>${money(inv.restaurant_charges)}</td>
                                    <td><strong>${money(inv.total_amount)}</strong></td>
                                    <td>
                                        <span class="badge ${escapeHtml(inv.payment_status)}">${escapeHtml(statusLabel(inv.payment_status))}</span>
                                        ${inv.payment_reference ? `<small class="cell-sub">${escapeHtml(inv.payment_method || '')} · ${escapeHtml(inv.payment_reference)}</small>` : ''}
                                        <div class="inline-form">
                                            ${inv.payment_status === 'unpaid' ? `<button class="mini-link js-open-pay-modal" type="button" data-invoice-id="${inv.id}">Pay / QR code</button>` : ''}
                                            <button class="mini-link js-open-receipt" type="button" data-invoice-id="${inv.id}">Receipt</button>
                                            ${inv.payment_status === 'paid' ? `<button class="mini-link danger-text js-refund-payment" type="button" data-invoice-id="${inv.id}">Cancel / Refund</button>` : ''}
                                        </div>
                                    </td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            ${payModalInvoice ? renderPaymentModal(db, payModalInvoice) : ''}
            ${receiptModalInvoice ? renderReceiptModal(db, receiptModalInvoice) : ''}
        `;
    }

    function renderReports(db) {
        const today = toLocalDateStr();
        const defaultFrom = `${today.slice(0, 7)}-01`;
        let from = uiState.reportFrom || defaultFrom;
        let to = uiState.reportTo || today;
        if (!parseLocalDate(from) || !parseLocalDate(to) || from > to) {
            from = defaultFrom;
            to = today;
        }

        const inRange = (day) => day && day >= from && day <= to;

        const bookingsInPeriod = db.bookings.filter((b) => inRange(isoToLocalDateStr(b.created_at)));
        const bookingsCount = bookingsInPeriod.length;
        const completedStays = db.bookings.filter((b) => b.status === 'checked_out' && inRange(b.check_out)).length;
        const paidInvoicesInPeriod = db.invoices.filter((i) => i.payment_status === 'paid' && inRange(isoToLocalDateStr(i.paid_at)));
        const paidRevenue = paidInvoicesInPeriod.reduce((sum, i) => sum + Number(i.total_amount || 0), 0);
        const restaurantSales = db.restaurant_orders
            .filter((o) => o.status !== 'cancelled' && inRange(isoToLocalDateStr(o.created_at)))
            .reduce((sum, o) => sum + Number(o.subtotal || 0), 0);

        const dailyCounts = new Map();
        for (const b of bookingsInPeriod) {
            const day = isoToLocalDateStr(b.created_at);
            dailyCounts.set(day, (dailyCounts.get(day) || 0) + 1);
        }
        const daily = [...dailyCounts.entries()]
            .sort((a, b) => b[0].localeCompare(a[0]))
            .slice(0, 15);
        const maxDaily = daily.length > 0 ? Math.max(...daily.map(([, c]) => c)) : 1;

        const customerMap = new Map(db.customers.map((c) => [c.id, c]));
        const roomMap = new Map(db.rooms.map((r) => [r.id, r]));
        const bookingMap = new Map(db.bookings.map((b) => [b.id, b]));
        const payments = [...paidInvoicesInPeriod]
            .sort((a, b) => (b.paid_at || '').localeCompare(a.paid_at || ''))
            .slice(0, 100);

        return `
            <div class="panel">
                <div class="panel-heading"><div><h3>Report period</h3><p class="muted">Choose a date range to refresh the summary.</p></div></div>
                <form id="report-filter-form" class="filter-form">
                    <label>From<input type="date" name="from" value="${escapeHtml(from)}" required></label>
                    <label>To<input type="date" name="to" value="${escapeHtml(to)}" required></label>
                    <button class="btn primary" type="submit">Apply filters</button>
                </form>
            </div>
            <div class="stats-grid report-stats">
                <article class="stat-card"><div class="stat-top"><span class="stat-icon blue">▣</span><span class="stat-caption">NEW BOOKINGS</span></div><strong>${bookingsCount}</strong><small>Created in selected period</small></article>
                <article class="stat-card"><div class="stat-top"><span class="stat-icon green">✓</span><span class="stat-caption">COMPLETED STAYS</span></div><strong>${completedStays}</strong><small>Checked out in selected period</small></article>
                <article class="stat-card"><div class="stat-top"><span class="stat-icon orange">₹</span><span class="stat-caption">PAID REVENUE</span></div><strong>${money(paidRevenue)}</strong><small>Invoices paid in selected period</small></article>
                <article class="stat-card"><div class="stat-top"><span class="stat-icon indigo">♨</span><span class="stat-caption">RESTAURANT SALES</span></div><strong>${money(restaurantSales)}</strong><small>Non-cancelled orders recorded</small></article>
            </div>
            <div class="quick-grid">
                <div class="panel">
                    <div class="panel-heading"><div><h3>Daily booking activity</h3><p class="muted">Reservations created per date</p></div></div>
                    ${daily.length === 0 ? '<div class="empty-box">No booking activity in this date range.</div>' : `
                        <div class="bar-list">
                            ${daily.map(([day, count]) => `
                                <div class="bar-row">
                                    <span>${escapeHtml(formatDateShort(day))}</span>
                                    <div class="bar-track"><i style="width:${Math.round((count / maxDaily) * 100)}%"></i></div>
                                    <strong>${count}</strong>
                                </div>
                            `).join('')}
                        </div>
                    `}
                </div>
                <div class="panel">
                    <div class="panel-heading"><div><h3>Report notes</h3><p class="muted">How to read these figures</p></div></div>
                    <div class="report-note"><strong>Paid revenue</strong><p>Only invoices marked as paid during the selected period are included.</p></div>
                    <div class="report-note"><strong>Restaurant sales</strong><p>Includes recorded orders except orders marked as cancelled. This is operational sales, not necessarily collected payment.</p></div>
                    <div class="report-note"><strong>New bookings</strong><p>Based on the date each booking record was created.</p></div>
                </div>
            </div>
            <div class="panel table-panel">
                <div class="panel-heading"><div><h3>Paid invoices</h3><p class="muted">Payments recorded between ${escapeHtml(formatDateMedium(from))} and ${escapeHtml(formatDateMedium(to))}.</p></div></div>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>INVOICE</th><th>GUEST</th><th>ROOM</th><th>METHOD / CODE</th><th>PAID ON</th><th>AMOUNT</th></tr></thead>
                        <tbody>
                            ${payments.length === 0 ? '<tr><td colspan="6" class="empty">No payments recorded in this period.</td></tr>' : payments.map((p) => {
                                const b = bookingMap.get(p.booking_id);
                                const cust = b ? customerMap.get(b.customer_id) : null;
                                const room = b ? roomMap.get(b.room_id) : null;
                                return `<tr>
                                    <td><strong>${escapeHtml(p.invoice_number)}</strong></td>
                                    <td>${escapeHtml(cust ? cust.full_name : 'Guest')}</td>
                                    <td>${escapeHtml(room ? room.room_number : '?')}</td>
                                    <td>${escapeHtml(p.payment_method || 'Manual')}${p.payment_reference ? `<small class="cell-sub">${escapeHtml(p.payment_reference)}</small>` : ''}</td>
                                    <td>${escapeHtml(formatDateMedium(p.paid_at))}</td>
                                    <td><strong>${money(p.total_amount)}</strong></td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function renderCareerLocation(db) {
        const hotel = getHotelSettings(db);
        return `
            <div class="page-intro">
                <div><h2>Career objective &amp; location</h2><p class="muted">Manage your hospitality career mission and property location details.</p></div>
                <span class="soft-pill">CAREER &amp; LOCATION</span>
            </div>
            <div class="content-grid two-col">
                <div class="panel">
                    <div class="panel-heading">
                        <div><h3>Career objective</h3><p class="muted">Hospitality vision, guest service commitment, and operational goal.</p></div>
                        <span class="soft-pill">CAREER</span>
                    </div>
                    <div class="report-note">
                        <strong>Current objective</strong>
                        <p>${escapeHtml(hotel.career_objective)}</p>
                    </div>
                    <form id="career-objective-form" class="form-grid" style="margin-top:14px;">
                        <label class="span-2">Update career objective
                            <textarea name="career_objective" rows="4" maxlength="600" required placeholder="Enter career objective">${escapeHtml(hotel.career_objective)}</textarea>
                        </label>
                        <div class="span-2"><button class="btn primary" type="submit">Save career objective</button></div>
                    </form>
                </div>
                <div class="panel">
                    <div class="panel-heading">
                        <div><h3>Location &amp; connectivity</h3><p class="muted">Property address and area highlights.</p></div>
                        <span class="soft-pill">LOCATION</span>
                    </div>
                    <div class="report-note">
                        <strong>${escapeHtml(hotel.address)}</strong>
                        <p>${escapeHtml(hotel.location_description)}</p>
                    </div>
                    <form id="location-details-form" class="form-grid" style="margin-top:14px;">
                        <label class="span-2">Address / Locality
                            <input name="address" value="${escapeHtml(hotel.address)}" maxlength="300" required placeholder="e.g. Roopena Agrahara, Bommanahalli, Bangalore">
                        </label>
                        <label class="span-2">Location overview
                            <textarea name="location_description" rows="4" maxlength="600" required placeholder="Describe location and connectivity">${escapeHtml(hotel.location_description)}</textarea>
                        </label>
                        <div class="span-2"><button class="btn primary" type="submit">Save location</button></div>
                    </form>
                </div>
            </div>
        `;
    }

    function renderHotelDetails(db) {
        const hotel = getHotelSettings(db);
        return `
            <div class="page-intro">
                <div><h2>Hotel details &amp; profile</h2><p class="muted">Manage your property name, contact details, GSTIN, check-in timings, and UPI settings.</p></div>
                <span class="soft-pill">PROPERTY PROFILE</span>
            </div>
            <div class="content-grid two-col">
                <div class="panel">
                    <div class="panel-heading"><div><h3>Edit hotel details</h3><p class="muted">Displayed on the sidebar, receipts, and payment codes.</p></div></div>
                    <form id="hotel-details-form" class="form-grid">
                        <label>Hotel name<input name="hotel_name" value="${escapeHtml(hotel.hotel_name)}" maxlength="120" required placeholder="e.g. Akhilesh Hotel"></label>
                        <label>Tagline<input name="tagline" value="${escapeHtml(hotel.tagline)}" maxlength="60" placeholder="HOTEL MANAGEMENT"></label>
                        <label>Phone number<input name="phone" value="${escapeHtml(hotel.phone)}" maxlength="40" placeholder="+91 98765 43210"></label>
                        <label>Email address<input type="email" name="email" value="${escapeHtml(hotel.email)}" maxlength="190" placeholder="frontdesk@hotel.com"></label>
                        <label class="span-2">Address<textarea name="address" rows="2" maxlength="300" placeholder="Street, city, state, PIN">${escapeHtml(hotel.address)}</textarea></label>
                        <label class="span-2">Location overview<textarea name="location_description" rows="3" maxlength="600" placeholder="Describe neighborhood and connectivity">${escapeHtml(hotel.location_description)}</textarea></label>
                        <label class="span-2">Career objective<textarea name="career_objective" rows="3" maxlength="600" placeholder="Hospitality mission and service objective">${escapeHtml(hotel.career_objective)}</textarea></label>
                        <label>GSTIN / Tax ID (optional)<input name="gst_number" value="${escapeHtml(hotel.gst_number)}" maxlength="40" placeholder="e.g. 27ABCDE1234F1Z5"></label>
                        <label>Hotel UPI ID<input name="upi_id" value="${escapeHtml(hotel.upi_id)}" maxlength="80" required placeholder="yourhotel@upi"></label>
                        <label>Check-in time<input name="checkin_time" value="${escapeHtml(hotel.checkin_time)}" maxlength="30" placeholder="12:00 PM"></label>
                        <label>Check-out time<input name="checkout_time" value="${escapeHtml(hotel.checkout_time)}" maxlength="30" placeholder="11:00 AM"></label>
                        <label class="span-2">UPI payee name<input name="payee_name" value="${escapeHtml(hotel.payee_name)}" maxlength="80" required placeholder="Business / payee name"></label>
                        <div class="span-2"><button class="btn primary" type="submit">Save hotel details</button></div>
                    </form>
                </div>
                <div class="panel customer-callout">
                    <span class="callout-icon">${escapeHtml(getHotelInitials(hotel.hotel_name))}</span>
                    <h3>${escapeHtml(hotel.hotel_name)}</h3>
                    <p>${escapeHtml(hotel.address || 'Add your hotel street address so it prints on every guest receipt.')}</p>
                    ${hotel.location_description ? `<p>${escapeHtml(hotel.location_description)}</p>` : ''}
                    ${hotel.career_objective ? `<div class="report-note"><strong>Career objective</strong><p>${escapeHtml(hotel.career_objective)}</p></div>` : ''}
                    <div class="summary-line"><span>Phone</span><strong>${escapeHtml(hotel.phone || '—')}</strong></div>
                    <div class="summary-line"><span>Email</span><strong>${escapeHtml(hotel.email || '—')}</strong></div>
                    <div class="summary-line"><span>GSTIN</span><strong>${escapeHtml(hotel.gst_number || 'Not set')}</strong></div>
                    <div class="summary-line"><span>Check-in / Check-out</span><strong>${escapeHtml(hotel.checkin_time || '—')} / ${escapeHtml(hotel.checkout_time || '—')}</strong></div>
                    <div class="summary-line"><span>UPI ID</span><strong>${escapeHtml(hotel.upi_id)}</strong></div>
                </div>
            </div>
        `;
    }

    function renderHotelOverview(db) {
        const hotel = getHotelSettings(db);
        const occupiedRoomIds = new Set(
            db.bookings.filter((b) => b.status === 'checked_in').map((b) => b.room_id)
        );
        const activeRooms = db.rooms.filter((r) => r.status === 'active');
        const roomGroupsMap = new Map();
        for (const r of activeRooms) {
            const key = r.room_type || 'Standard';
            if (!roomGroupsMap.has(key)) {
                roomGroupsMap.set(key, {
                    type: key,
                    total: 0,
                    availableNow: 0,
                    minPrice: Number(r.price_per_night),
                    maxPrice: Number(r.price_per_night)
                });
            }
            const g = roomGroupsMap.get(key);
            g.total += 1;
            if (!occupiedRoomIds.has(r.id)) g.availableNow += 1;
            g.minPrice = Math.min(g.minPrice, Number(r.price_per_night));
            g.maxPrice = Math.max(g.maxPrice, Number(r.price_per_night));
        }
        const roomGroups = [...roomGroupsMap.values()];
        const availableMenu = db.restaurant_items
            .filter((i) => i.available)
            .sort((a, b) => String(a.item_name).localeCompare(String(b.item_name)));

        return `
            <div class="hotel-hero">
                <div class="hotel-hero-left">
                    <span class="brand-mark large">${escapeHtml(getHotelInitials(hotel.hotel_name))}</span>
                    <div>
                        <div class="eyebrow" style="color:#f1b761;">${escapeHtml(hotel.tagline || 'HOTEL MANAGEMENT')}</div>
                        <h2>${escapeHtml(hotel.hotel_name)}</h2>
                        <p>📍 ${escapeHtml(hotel.address || 'Roopena Agrahara, Bommanahalli, Bangalore')}</p>
                        <div class="showcase-tags">
                            <span class="showcase-tag">Check-in: ${escapeHtml(hotel.checkin_time || '12:00 PM')}</span>
                            <span class="showcase-tag">Check-out: ${escapeHtml(hotel.checkout_time || '11:00 AM')}</span>
                            <span class="showcase-tag">${activeRooms.length} Active Rooms</span>
                            <span class="showcase-tag">UPI: ${escapeHtml(hotel.upi_id)}</span>
                        </div>
                    </div>
                </div>
                <div class="hotel-hero-actions">
                    <a class="btn primary" href="#bookings">＋ Book a Room</a>
                    <a class="btn secondary" href="#hotel_details">Edit Hotel Info</a>
                </div>
            </div>

            <div class="content-grid two-col">
                <div class="panel">
                    <div class="panel-heading">
                        <div><h3>Location &amp; connectivity</h3><p class="muted">${escapeHtml(hotel.address)}</p></div>
                        <a class="text-link" href="#career_location">Edit →</a>
                    </div>
                    <p class="muted">${escapeHtml(hotel.location_description)}</p>
                    <div class="summary-line"><span>Phone</span><strong>${escapeHtml(hotel.phone || '—')}</strong></div>
                    <div class="summary-line"><span>Email</span><strong>${escapeHtml(hotel.email || '—')}</strong></div>
                </div>
                <div class="panel">
                    <div class="panel-heading">
                        <div><h3>Career objective &amp; mission</h3><p class="muted">Our hospitality standards</p></div>
                        <a class="text-link" href="#career_location">Edit →</a>
                    </div>
                    <p class="muted">${escapeHtml(hotel.career_objective)}</p>
                    <div class="summary-line"><span>GSTIN</span><strong>${escapeHtml(hotel.gst_number || 'Not set')}</strong></div>
                    <div class="summary-line"><span>UPI Payee</span><strong>${escapeHtml(hotel.payee_name || hotel.hotel_name)}</strong></div>
                </div>
            </div>

            <div class="panel">
                <div class="panel-heading">
                    <div><h3>Rooms &amp; nightly tariffs</h3><p class="muted">Available room categories and automatic pricing</p></div>
                    <a class="text-link" href="#rooms">Manage rooms →</a>
                </div>
                ${roomGroups.length === 0 ? '<div class="empty-box">No active rooms configured yet.</div>' : `
                    <div class="showcase-rooms-grid">
                        ${roomGroups.map((g) => `
                            <div class="showcase-room-card">
                                <div>
                                    <h4>${escapeHtml(g.type)} Room</h4>
                                    <small class="muted">${g.availableNow} of ${g.total} ready for check-in</small>
                                </div>
                                <div class="showcase-room-price">
                                    ${g.minPrice === g.maxPrice ? money(g.minPrice) : `${money(g.minPrice)} – ${money(g.maxPrice)}`}
                                    <small>/ night</small>
                                </div>
                                <div>
                                    <a class="btn small primary" href="#bookings">Book ${escapeHtml(g.type)} →</a>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `}
            </div>

            <div class="panel">
                <div class="panel-heading">
                    <div><h3>In-house restaurant menu</h3><p class="muted">Fresh meals and beverages available for room &amp; walk-in orders</p></div>
                    <a class="text-link" href="#restaurant">Order food →</a>
                </div>
                ${availableMenu.length === 0 ? '<div class="empty-box">No menu items available right now.</div>' : `
                    <div class="showcase-menu-grid">
                        ${availableMenu.map((item) => `
                            <div class="showcase-menu-item">
                                <span>${escapeHtml(item.item_name)}</span>
                                <strong>${money(item.price)}</strong>
                            </div>
                        `).join('')}
                    </div>
                `}
            </div>
        `;
    }

    function renderAppShell(db, admin, route, flash) {
        const title = PAGE_TITLES[route] || PAGE_TITLES.dashboard;
        const hotel = getHotelSettings(db);
        let contentHtml = '';
        switch (route) {
            case 'rooms':
                contentHtml = renderRooms(db);
                break;
            case 'bookings':
                contentHtml = renderBookings(db);
                break;
            case 'customers':
                contentHtml = renderCustomers(db);
                break;
            case 'checkin_checkout':
                contentHtml = renderCheckinCheckout(db);
                break;
            case 'restaurant':
                contentHtml = renderRestaurant(db);
                break;
            case 'billing':
                contentHtml = renderBilling(db);
                break;
            case 'reports':
                contentHtml = renderReports(db);
                break;
            case 'career_location':
                contentHtml = renderCareerLocation(db);
                break;
            case 'hotel_details':
                contentHtml = renderHotelDetails(db);
                break;
            case 'hotel_overview':
                contentHtml = renderHotelOverview(db);
                break;
            case 'dashboard':
            default:
                contentHtml = renderDashboard(db, admin);
                break;
        }

        document.title = `${title} | ${hotel.hotel_name}`;
        const initial = escapeHtml((admin.username || 'A').charAt(0).toUpperCase());
        const brandInitials = escapeHtml(getHotelInitials(hotel.hotel_name));

        return `
            <div class="app-shell">
                <aside class="sidebar">
                    <a class="brand" href="#hotel_overview" title="Open Akhilesh Hotel overview page">
                        <span class="brand-mark">${brandInitials}</span>
                        <span><strong>${escapeHtml(hotel.hotel_name)}</strong><small>${escapeHtml(hotel.tagline || 'HOTEL MANAGEMENT')}</small></span>
                    </a>
                    <div class="side-label">MAIN MENU</div>
                    <nav class="side-nav">
                        ${NAV_ITEMS.map((item) => `
                            <a class="${route === item.key ? 'active' : ''}" href="#${item.key}">
                                <span class="nav-icon">${escapeHtml(item.icon)}</span><span>${escapeHtml(item.label)}</span>
                            </a>
                        `).join('')}
                        <a class="mobile-only-nav" href="#login" id="mobile-logout-btn">
                            <span class="nav-icon">↪</span><span>Sign out</span>
                        </a>
                    </nav>
                    <div class="sidebar-bottom">
                        <div class="admin-mini">
                            <span class="avatar">${initial}</span>
                            <span><strong>${escapeHtml(admin.username)}</strong><small>Administrator</small></span>
                        </div>
                        <button class="logout-link" type="button" id="logout-btn">↪ &nbsp; Sign out</button>
                        <button class="reset-link" type="button" id="reset-db-btn">↺ &nbsp; Reset demo data</button>
                    </div>
                </aside>
                <main class="main-area">
                    <header class="topbar">
                        <div>
                            <div class="eyebrow">HOTEL OPERATIONS</div>
                            <h1>${escapeHtml(title)}</h1>
                        </div>
                        <div class="topbar-right">
                            <span class="status-dot"></span><span>System online</span>
                            <span class="top-date">${escapeHtml(formatTopDate())}</span>
                        </div>
                    </header>
                    <section class="page-content">
                        ${renderFlash(flash)}
                        ${contentHtml}
                    </section>
                    <footer class="footer">© ${new Date().getFullYear()} ${escapeHtml(hotel.hotel_name)} <span>${escapeHtml(hotel.address || 'Hotel operations made simple')}</span></footer>
                </main>
            </div>
        `;
    }

    function bindEvents(route) {
        const root = document.getElementById('app-root');
        if (isLoginStandalonePage()) {
            if (root.dataset.authBound === '1') return;
            root.dataset.authBound = '1';
        }

        root.querySelectorAll('.js-auth-tab').forEach((btn) => {
            btn.addEventListener('click', () => {
                uiState.authTab = btn.getAttribute('data-tab') || 'login';
                render();
            });
        });

        root.querySelectorAll('.js-toggle-pw').forEach((btn) => {
            btn.addEventListener('click', () => {
                const field = btn.parentElement ? btn.parentElement.querySelector('input') : null;
                if (!field) return;
                const showing = field.type === 'text';
                field.type = showing ? 'password' : 'text';
                btn.textContent = showing ? 'Show' : 'Hide';
            });
        });

        const demoBtn = root.querySelector('#demo-admin-btn');
        if (demoBtn) {
            demoBtn.addEventListener('click', async () => {
                const db = loadDb();
                let admin = db.admins.find((a) => a.username === 'admin');
                if (!admin) {
                    admin = {
                        id: db.nextIds.admins++,
                        username: 'admin',
                        password_hash: await hashPassword('Admin@123456'),
                        created_at: new Date().toISOString(),
                        last_login_at: new Date().toISOString()
                    };
                    db.admins.push(admin);
                    saveDb(db);
                }
                setSession({ adminId: admin.id, username: admin.username });
                setFlash('success', 'Signed in as demo administrator (admin).');
                goAfterLogin();
            });
        }

        const registerForm = root.querySelector('#register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', async (event) => {
                event.preventDefault();
                const data = new FormData(registerForm);
                const username = String(data.get('username') || '').trim();
                const password = String(data.get('password') || '');
                const confirm = String(data.get('confirm_password') || '');

                if (!/^[A-Za-z0-9_.-]{4,50}$/.test(username)) {
                    setFlash('error', 'Username must be 4–50 characters and use letters, numbers, dot, dash or underscore.');
                    render();
                    return;
                }
                if (password.length < 12) {
                    setFlash('error', 'Use a password with at least 12 characters.');
                    render();
                    return;
                }
                if (password !== confirm) {
                    setFlash('error', 'Passwords do not match.');
                    render();
                    return;
                }

                const db = loadDb();
                if (db.admins.some((a) => a.username.toLowerCase() === username.toLowerCase())) {
                    setFlash('error', 'That username already exists. Try another or reset its password.');
                    render();
                    return;
                }

                db.admins.push({
                    id: db.nextIds.admins++,
                    username,
                    password_hash: await hashPassword(password),
                    created_at: new Date().toISOString(),
                    last_login_at: null
                });
                saveDb(db);
                setRememberedUsername(username);
                const loginUsername = document.getElementById('login-username');
                if (loginUsername) loginUsername.value = username;
                registerForm.reset();
                uiState.authTab = 'login';
                setFlash('success', `Account "${username}" created. Sign in below.`);
                render();
            });
        }

        const resetPwForm = root.querySelector('#reset-password-form');
        if (resetPwForm) {
            resetPwForm.addEventListener('submit', async (event) => {
                event.preventDefault();
                const data = new FormData(resetPwForm);
                const username = String(data.get('username') || '').trim();
                const password = String(data.get('password') || '');
                const confirm = String(data.get('confirm_password') || '');

                if (!username) {
                    setFlash('error', 'Enter an existing username.');
                    render();
                    return;
                }
                if (password.length < 12) {
                    setFlash('error', 'Use a password with at least 12 characters.');
                    render();
                    return;
                }
                if (password !== confirm) {
                    setFlash('error', 'Passwords do not match.');
                    render();
                    return;
                }

                const db = loadDb();
                const admin = db.admins.find((a) => a.username === username);
                if (!admin) {
                    setFlash('error', `No admin account found for "${username}".`);
                    render();
                    return;
                }

                admin.password_hash = await hashPassword(password);
                db.login_attempts = db.login_attempts.filter((a) => a.username !== username);
                saveDb(db);
                setRememberedUsername(username);
                const loginUsername = document.getElementById('login-username');
                if (loginUsername) loginUsername.value = username;
                resetPwForm.reset();
                uiState.authTab = 'login';
                setFlash('success', `Password updated for "${username}". Sign in below.`);
                render();
            });
        }

        const setupForm = root.querySelector('#setup-form');
        if (setupForm) {
            setupForm.addEventListener('submit', async (event) => {
                event.preventDefault();
                const data = new FormData(setupForm);
                const username = String(data.get('username') || '').trim();
                const password = String(data.get('password') || '');
                const confirm = String(data.get('confirm_password') || '');

                if (!/^[A-Za-z0-9_.-]{4,50}$/.test(username)) {
                    setFlash('error', 'Username must be 4–50 characters and use letters, numbers, dot, dash or underscore.');
                    render();
                    return;
                }
                if (password.length < 12) {
                    setFlash('error', 'Use a password with at least 12 characters.');
                    render();
                    return;
                }
                if (password !== confirm) {
                    setFlash('error', 'Passwords do not match.');
                    render();
                    return;
                }

                const db = loadDb();
                if (db.admins.length > 0) {
                    setFlash('error', 'An administrator account already exists.');
                    render();
                    return;
                }

                const passwordHash = await hashPassword(password);
                db.admins.push({
                    id: db.nextIds.admins++,
                    username,
                    password_hash: passwordHash,
                    created_at: new Date().toISOString(),
                    last_login_at: null
                });
                saveDb(db);
                setFlash('success', 'Administrator created. Sign in below.');
                navigate('login');
            });
        }

        const loginForm = root.querySelector('#login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', async (event) => {
                event.preventDefault();
                const data = new FormData(loginForm);
                const username = String(data.get('username') || '').trim();
                const password = String(data.get('password') || '');
                const remember = Boolean(data.get('remember'));
                const db = loadDb();
                const cutoff = Date.now() - 15 * 60 * 1000;

                db.login_attempts = db.login_attempts.filter((a) => new Date(a.attempted_at).getTime() >= cutoff);
                const recentAttempts = db.login_attempts.filter((a) => a.username === username);
                if (recentAttempts.length >= 5) {
                    saveDb(db);
                    setFlash('error', 'Too many attempts. Please wait 15 minutes and try again.');
                    render();
                    return;
                }

                let admin = db.admins.find((a) => a.username === username);
                if (!admin && username === 'admin' && password === 'Admin@123456') {
                    admin = {
                        id: db.nextIds.admins++,
                        username: 'admin',
                        password_hash: await hashPassword('Admin@123456'),
                        created_at: new Date().toISOString(),
                        last_login_at: null
                    };
                    db.admins.push(admin);
                }
                if (admin && await verifyPassword(password, admin.password_hash)) {
                    admin.last_login_at = new Date().toISOString();
                    db.login_attempts = db.login_attempts.filter((a) => a.username !== username);
                    saveDb(db);
                    setRememberedUsername(remember ? username : '');
                    setSession({ adminId: admin.id, username: admin.username });
                    goAfterLogin();
                    return;
                }

                db.login_attempts.push({
                    id: db.nextIds.login_attempts++,
                    username,
                    attempted_at: new Date().toISOString()
                });
                saveDb(db);
                setFlash('error', 'Invalid username or password.');
                render();
            });
        }

        const logoutBtn = root.querySelector('#logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                setSession(null);
                goAfterLogout();
            });
        }

        const mobileLogoutBtn = root.querySelector('#mobile-logout-btn');
        if (mobileLogoutBtn) {
            mobileLogoutBtn.addEventListener('click', (event) => {
                event.preventDefault();
                setSession(null);
                goAfterLogout();
            });
        }

        root.querySelectorAll('#reset-db-btn, #reset-db-btn-2').forEach((resetDbBtn) => {
            resetDbBtn.addEventListener('click', async () => {
                if (!window.confirm('Reset all rooms, bookings, customers, restaurant orders, invoices and admin accounts back to initial demo data?')) {
                    return;
                }
                localStorage.removeItem(STORAGE_KEY);
                setSession(null);
                await ensureDefaultAdmin();
                setFlash('success', 'Demo data has been reset. Sign in with admin / Admin@123456.');
                goAfterLogout();
            });
        });

        const dashNewBookingBtn = root.querySelector('#dash-new-booking-btn');
        if (dashNewBookingBtn) {
            dashNewBookingBtn.addEventListener('click', () => {
                uiState.focusNewBooking = true;
            });
        }

        if (route === 'rooms') {
            const addRoomForm = root.querySelector('#add-room-form');
            if (addRoomForm) {
                const roomTypeSelect = addRoomForm.querySelector('select[name="room_type"]');
                const priceInput = addRoomForm.querySelector('input[name="price_per_night"]');
                if (roomTypeSelect && priceInput) {
                    roomTypeSelect.addEventListener('change', () => {
                        const autoPrice = DEFAULT_ROOM_PRICES[roomTypeSelect.value];
                        if (autoPrice) {
                            priceInput.value = autoPrice;
                        }
                    });
                }

                addRoomForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const data = new FormData(addRoomForm);
                    const number = String(data.get('room_number') || '').trim();
                    const type = String(data.get('room_type') || 'Standard').trim();
                    const price = Number(data.get('price_per_night'));

                    if (!number || number.length > 20 || !type || !Number.isFinite(price) || price <= 0) {
                        setFlash('error', 'Enter a room number, room type and a valid nightly rate.');
                        render();
                        return;
                    }

                    const db = loadDb();
                    const duplicate = db.rooms.some((r) => r.room_number.toLowerCase() === number.toLowerCase());
                    if (duplicate) {
                        setFlash('error', 'Could not add room. The room number may already exist.');
                        render();
                        return;
                    }

                    db.rooms.push({
                        id: db.nextIds.rooms++,
                        room_number: number,
                        room_type: type,
                        price_per_night: Number(price.toFixed(2)),
                        status: 'active',
                        created_at: new Date().toISOString()
                    });
                    saveDb(db);
                    setFlash('success', 'Room added successfully.');
                    render();
                });
            }

            root.querySelectorAll('.js-save-room').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = Number(btn.getAttribute('data-room-id'));
                    const row = root.querySelector(`tr[data-room-id="${id}"]`);
                    if (!row) return;
                    const number = row.querySelector('[data-field="room_number"]').value.trim();
                    const type = row.querySelector('[data-field="room_type"]').value.trim();
                    const price = Number(row.querySelector('[data-field="price_per_night"]').value);
                    const status = row.querySelector('[data-field="status"]').value;

                    if (id < 1 || !number || number.length > 20 || !type || !Number.isFinite(price) || price <= 0 || (status !== 'active' && status !== 'maintenance')) {
                        setFlash('error', 'Please check the room details.');
                        render();
                        return;
                    }

                    const db = loadDb();
                    const duplicate = db.rooms.some((r) => r.id !== id && r.room_number.toLowerCase() === number.toLowerCase());
                    if (duplicate) {
                        setFlash('error', 'Could not update room. Check that the room number is unique.');
                        render();
                        return;
                    }

                    const room = db.rooms.find((r) => r.id === id);
                    if (!room) return;
                    room.room_number = number;
                    room.room_type = type;
                    room.price_per_night = Number(price.toFixed(2));
                    room.status = status;
                    saveDb(db);
                    setFlash('success', 'Room details updated.');
                    render();
                });
            });
        }

        if (route === 'bookings') {
            const newBookingForm = root.querySelector('#new-booking-form');
            if (newBookingForm) {
                if (uiState.focusNewBooking) {
                    uiState.focusNewBooking = false;
                    const nameInput = newBookingForm.querySelector('input[name="guest_name"]');
                    if (nameInput) nameInput.focus();
                }

                const checkInInput = newBookingForm.querySelector('input[name="check_in"]');
                const checkOutInput = newBookingForm.querySelector('input[name="check_out"]');
                const roomSelect = newBookingForm.querySelector('select[name="room_id"]');
                const pricePreview = newBookingForm.querySelector('#booking-price-preview');

                const updateBookingPricePreview = () => {
                    if (!pricePreview || !roomSelect || !checkInInput || !checkOutInput) return;
                    const roomId = Number(roomSelect.value);
                    const checkIn = checkInInput.value;
                    const checkOut = checkOutInput.value;
                    const db = loadDb();
                    const room = db.rooms.find((r) => r.id === roomId);
                    if (!room) {
                        pricePreview.innerHTML = '<span>Select a room and stay dates to calculate the automatic room price.</span><strong>—</strong>';
                        return;
                    }
                    const nights = diffDays(checkIn, checkOut);
                    if (!parseLocalDate(checkIn) || !parseLocalDate(checkOut) || nights < 1) {
                        pricePreview.innerHTML = `<span>Room ${escapeHtml(room.room_number)} (${escapeHtml(room.room_type)}) · ${money(room.price_per_night)}/night · Check-out must be after check-in</span><strong>—</strong>`;
                        return;
                    }
                    const total = nights * Number(room.price_per_night);
                    pricePreview.innerHTML = `<span>Room ${escapeHtml(room.room_number)} (${escapeHtml(room.room_type)}) · ${nights} night${nights === 1 ? '' : 's'} × ${money(room.price_per_night)}/night</span><strong>${money(total)}</strong>`;
                };

                if (checkInInput && checkOutInput) {
                    checkInInput.addEventListener('change', () => {
                        if (checkInInput.value) {
                            const minOut = addDays(checkInInput.value, 1);
                            checkOutInput.min = minOut;
                            if (!checkOutInput.value || checkOutInput.value <= checkInInput.value) {
                                checkOutInput.value = minOut;
                            }
                        }
                        updateBookingPricePreview();
                    });
                    checkOutInput.addEventListener('change', updateBookingPricePreview);
                }
                if (roomSelect) {
                    roomSelect.addEventListener('change', updateBookingPricePreview);
                }
                updateBookingPricePreview();

                const bookingTypeSelect = newBookingForm.querySelector('select[name="booking_type"]');
                const initialStatusSelect = newBookingForm.querySelector('select[name="initial_status"]');
                if (bookingTypeSelect && initialStatusSelect) {
                    bookingTypeSelect.addEventListener('change', () => {
                        initialStatusSelect.value = bookingTypeSelect.value === 'walk_in' ? 'checked_in' : 'booked';
                    });
                }

                newBookingForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const data = new FormData(newBookingForm);
                    const name = String(data.get('guest_name') || '').trim();
                    const phone = String(data.get('phone') || '').trim();
                    const email = String(data.get('email') || '').trim();
                    const roomId = Number(data.get('room_id'));
                    const bookingType = bookingTypeKey(String(data.get('booking_type') || 'reservation'));
                    const initialStatusRaw = String(data.get('initial_status') || 'booked');
                    const initialStatus = initialStatusRaw === 'checked_in' ? 'checked_in' : 'booked';
                    const checkIn = String(data.get('check_in') || '');
                    const checkOut = String(data.get('check_out') || '');
                    const notes = String(data.get('notes') || '').trim();

                    const validDates = Boolean(parseLocalDate(checkIn)) && Boolean(parseLocalDate(checkOut)) && checkOut > checkIn;
                    if (!name || !phone || roomId < 1 || !validDates || (email !== '' && !isValidEmail(email))) {
                        setFlash('error', 'Complete the guest and booking details. Check-out must be after check-in.');
                        render();
                        return;
                    }

                    const db = loadDb();
                    const room = db.rooms.find((r) => r.id === roomId && r.status === 'active');
                    if (!room) {
                        setFlash('error', 'Selected room is not active.');
                        render();
                        return;
                    }

                    const hasOverlap = db.bookings.some((b) =>
                        b.room_id === roomId
                        && (b.status === 'booked' || b.status === 'checked_in')
                        && b.check_in < checkOut
                        && b.check_out > checkIn
                    );
                    if (hasOverlap) {
                        setFlash('error', 'That room is already reserved for some or all of those dates.');
                        render();
                        return;
                    }

                    let customer = db.customers.find((c) => c.phone === phone);
                    if (customer) {
                        customer.full_name = name;
                        customer.email = email !== '' ? email : null;
                    } else {
                        customer = {
                            id: db.nextIds.customers++,
                            full_name: name,
                            phone,
                            email: email !== '' ? email : null,
                            created_at: new Date().toISOString()
                        };
                        db.customers.push(customer);
                    }

                    db.bookings.push({
                        id: db.nextIds.bookings++,
                        customer_id: customer.id,
                        room_id: roomId,
                        booking_type: bookingType,
                        check_in: checkIn,
                        check_out: checkOut,
                        nightly_rate: Number(room.price_per_night),
                        status: initialStatus,
                        notes: notes !== '' ? notes : null,
                        created_at: new Date().toISOString()
                    });
                    saveDb(db);
                    setFlash('success', `${bookingTypeLabel(bookingType)} created (${statusLabel(initialStatus)}).`);
                    render();
                });
            }

            root.querySelectorAll('.js-booking-filter').forEach((btn) => {
                btn.addEventListener('click', () => {
                    uiState.bookingFilter = btn.getAttribute('data-filter') || 'all';
                    render();
                });
            });
        }

        if (route === 'customers') {
            const addCustomerForm = root.querySelector('#add-customer-form');
            if (addCustomerForm) {
                addCustomerForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const data = new FormData(addCustomerForm);
                    const name = String(data.get('full_name') || '').trim();
                    const phone = String(data.get('phone') || '').trim();
                    const email = String(data.get('email') || '').trim();

                    if (!name || name.length > 120 || !phone || phone.length > 30 || (email !== '' && !isValidEmail(email))) {
                        setFlash('error', 'Enter a valid name, phone number and email address.');
                        render();
                        return;
                    }

                    const db = loadDb();
                    if (db.customers.some((c) => c.phone === phone)) {
                        setFlash('error', 'That phone number is already registered. Use the existing customer record when creating a booking.');
                        render();
                        return;
                    }

                    db.customers.push({
                        id: db.nextIds.customers++,
                        full_name: name,
                        phone,
                        email: email !== '' ? email : null,
                        created_at: new Date().toISOString()
                    });
                    saveDb(db);
                    setFlash('success', 'Customer added successfully.');
                    render();
                });
            }

            const searchForm = root.querySelector('#customer-search-form');
            if (searchForm) {
                searchForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const data = new FormData(searchForm);
                    uiState.customerSearch = String(data.get('q') || '').trim();
                    render();
                });
            }

            const clearBtn = root.querySelector('#clear-customer-search');
            if (clearBtn) {
                clearBtn.addEventListener('click', () => {
                    uiState.customerSearch = '';
                    render();
                });
            }
        }

        if (route === 'checkin_checkout') {
            const transitions = {
                checkin: { from: 'booked', to: 'checked_in', message: 'Guest checked in.' },
                checkout: { from: 'checked_in', to: 'checked_out', message: 'Guest checked out.' },
                cancel: { from: 'booked', to: 'cancelled', message: 'Booking cancelled.' }
            };

            root.querySelectorAll('.js-booking-transition').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const confirmMsg = btn.getAttribute('data-confirm');
                    if (confirmMsg && !window.confirm(confirmMsg)) return;
                    const id = Number(btn.getAttribute('data-booking-id'));
                    const action = btn.getAttribute('data-action');
                    const t = transitions[action];
                    if (id < 1 || !t) {
                        setFlash('error', 'Invalid booking action.');
                        render();
                        return;
                    }

                    const db = loadDb();
                    const booking = db.bookings.find((b) => b.id === id && b.status === t.from);
                    if (!booking) {
                        setFlash('error', 'This booking has changed already or is not eligible for that action.');
                        render();
                        return;
                    }

                    booking.status = t.to;
                    saveDb(db);
                    setFlash('success', t.message);
                    render();
                });
            });
        }

        if (route === 'restaurant') {
            const orderForm = root.querySelector('#restaurant-order-form');
            if (orderForm) {
                orderForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const data = new FormData(orderForm);
                    const bookingId = Number(data.get('booking_id') || 0);
                    let guest = String(data.get('customer_name') || '').trim();
                    const itemId = Number(data.get('item_id'));
                    const quantity = Number(data.get('quantity'));

                    const db = loadDb();
                    const item = db.restaurant_items.find((i) => i.id === itemId && i.available);
                    if (!item || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
                        setFlash('error', 'Select an available menu item and quantity from 1 to 100.');
                        render();
                        return;
                    }

                    if (bookingId > 0) {
                        const booking = db.bookings.find((b) => b.id === bookingId && b.status !== 'cancelled');
                        if (!booking) {
                            setFlash('error', 'Selected booking was not found.');
                            render();
                            return;
                        }
                        if (!guest) {
                            const customer = db.customers.find((c) => c.id === booking.customer_id);
                            guest = customer ? customer.full_name : '';
                        }
                    }
                    if (!guest) guest = 'Walk-in guest';

                    const unitPrice = Number(item.price);
                    db.restaurant_orders.push({
                        id: db.nextIds.restaurant_orders++,
                        booking_id: bookingId > 0 ? bookingId : null,
                        customer_name: guest,
                        item_id: itemId,
                        quantity,
                        unit_price: unitPrice,
                        subtotal: Number((unitPrice * quantity).toFixed(2)),
                        status: 'ordered',
                        created_at: new Date().toISOString()
                    });
                    saveDb(db);
                    setFlash('success', 'Restaurant order recorded.');
                    render();
                });
            }

            const addItemForm = root.querySelector('#add-menu-item-form');
            if (addItemForm) {
                addItemForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const data = new FormData(addItemForm);
                    const name = String(data.get('item_name') || '').trim();
                    const price = Number(data.get('price'));

                    if (!name || name.length > 120 || !Number.isFinite(price) || price <= 0) {
                        setFlash('error', 'Enter a menu item name and a valid price.');
                        render();
                        return;
                    }

                    const db = loadDb();
                    db.restaurant_items.push({
                        id: db.nextIds.restaurant_items++,
                        item_name: name,
                        price: Number(price.toFixed(2)),
                        available: true,
                        created_at: new Date().toISOString()
                    });
                    saveDb(db);
                    setFlash('success', 'Menu item added.');
                    render();
                });
            }

            root.querySelectorAll('.js-order-action').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const orderId = Number(btn.getAttribute('data-order-id'));
                    const action = btn.getAttribute('data-action');
                    const newStatus = action === 'serve' ? 'served' : 'cancelled';

                    const db = loadDb();
                    const order = db.restaurant_orders.find((o) => o.id === orderId && o.status === 'ordered');
                    if (order) {
                        order.status = newStatus;
                        saveDb(db);
                    }
                    setFlash('success', newStatus === 'served' ? 'Order marked as served.' : 'Order cancelled.');
                    render();
                });
            });
        }

        if (route === 'billing') {
            const invoiceForm = root.querySelector('#generate-invoice-form');
            if (invoiceForm) {
                invoiceForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const data = new FormData(invoiceForm);
                    const bookingId = Number(data.get('booking_id'));
                    const extraRaw = data.get('extra_charges');
                    const extra = extraRaw === '' || extraRaw === null ? 0 : Number(extraRaw);

                    if (bookingId < 1 || !Number.isFinite(extra) || extra < 0) {
                        setFlash('error', 'Enter a valid booking and extra charge amount.');
                        render();
                        return;
                    }

                    const db = loadDb();
                    const booking = db.bookings.find((b) => b.id === bookingId && (b.status === 'checked_in' || b.status === 'checked_out'));
                    if (!booking) {
                        setFlash('error', 'Only checked-in or checked-out bookings can be invoiced.');
                        render();
                        return;
                    }
                    if (db.invoices.some((i) => i.booking_id === bookingId)) {
                        setFlash('error', 'An invoice already exists for this booking.');
                        render();
                        return;
                    }

                    const customer = db.customers.find((c) => c.id === booking.customer_id);
                    const nights = Math.max(1, diffDays(booking.check_in, booking.check_out));
                    const roomCharges = Number((nights * Number(booking.nightly_rate)).toFixed(2));
                    const restaurantCharges = Number(
                        db.restaurant_orders
                            .filter((o) => o.booking_id === bookingId && o.status !== 'cancelled')
                            .reduce((sum, o) => sum + Number(o.subtotal || 0), 0)
                            .toFixed(2)
                    );
                    const extraCharges = Number(extra.toFixed(2));
                    const total = Number((roomCharges + restaurantCharges + extraCharges).toFixed(2));
                    const dateStamp = toLocalDateStr().replace(/-/g, '');
                    const invoiceNumber = `AH-${dateStamp}-${randomHex(3).toUpperCase()}`;

                    db.invoices.push({
                        id: db.nextIds.invoices++,
                        booking_id: bookingId,
                        invoice_number: invoiceNumber,
                        room_charges: roomCharges,
                        restaurant_charges: restaurantCharges,
                        extra_charges: extraCharges,
                        total_amount: total,
                        payment_status: 'unpaid',
                        payment_method: null,
                        payment_reference: null,
                        paid_at: null,
                        created_at: new Date().toISOString()
                    });
                    saveDb(db);
                    uiState.payModalInvoiceId = db.nextIds.invoices - 1;
                    uiState.payMethod = 'UPI';
                    setFlash('success', `Invoice ${invoiceNumber} generated for ${customer ? customer.full_name : 'guest'}.`);
                    render();
                });
            }

            const upiForm = root.querySelector('#upi-settings-form');
            if (upiForm) {
                upiForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const data = new FormData(upiForm);
                    const upiId = String(data.get('upi_id') || '').trim();
                    const payeeName = String(data.get('payee_name') || '').trim();
                    if (!upiId || !upiId.includes('@') || !payeeName) {
                        setFlash('error', 'Enter a valid UPI ID (e.g. name@bank) and payee name.');
                        render();
                        return;
                    }
                    const db = loadDb();
                    db.settings = {
                        ...getHotelSettings(db),
                        upi_id: upiId,
                        payee_name: payeeName
                    };
                    saveDb(db);
                    setFlash('success', 'Hotel UPI payment settings saved.');
                    render();
                });
            }

            root.querySelectorAll('.js-open-pay-modal').forEach((btn) => {
                btn.addEventListener('click', () => {
                    uiState.receiptModalInvoiceId = null;
                    uiState.payModalInvoiceId = Number(btn.getAttribute('data-invoice-id'));
                    uiState.payMethod = 'UPI';
                    render();
                });
            });

            root.querySelectorAll('.js-open-receipt').forEach((btn) => {
                btn.addEventListener('click', () => {
                    uiState.payModalInvoiceId = null;
                    uiState.receiptModalInvoiceId = Number(btn.getAttribute('data-invoice-id'));
                    render();
                });
            });

            root.querySelectorAll('.js-close-modal').forEach((btn) => {
                btn.addEventListener('click', () => {
                    uiState.payModalInvoiceId = null;
                    uiState.receiptModalInvoiceId = null;
                    render();
                });
            });

            const backdrop = root.querySelector('#modal-backdrop');
            if (backdrop) {
                backdrop.addEventListener('click', (event) => {
                    if (event.target === backdrop) {
                        uiState.payModalInvoiceId = null;
                        uiState.receiptModalInvoiceId = null;
                        render();
                    }
                });
            }

            root.querySelectorAll('.js-select-pay-method').forEach((btn) => {
                btn.addEventListener('click', () => {
                    uiState.payMethod = btn.getAttribute('data-method') || 'UPI';
                    render();
                });
            });

            const copyUpiBtn = root.querySelector('#copy-upi-link-btn');
            if (copyUpiBtn) {
                copyUpiBtn.addEventListener('click', async () => {
                    const text = copyUpiBtn.getAttribute('data-copy') || '';
                    try {
                        if (navigator.clipboard && navigator.clipboard.writeText) {
                            await navigator.clipboard.writeText(text);
                            copyUpiBtn.textContent = 'Copied!';
                            return;
                        }
                    } catch (_) {
                        // Fallback below.
                    }
                    window.prompt('Copy UPI payment link:', text);
                });
            }

            const confirmPayForm = root.querySelector('#confirm-payment-form');
            if (confirmPayForm) {
                confirmPayForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const invoiceId = Number(confirmPayForm.getAttribute('data-invoice-id'));
                    const data = new FormData(confirmPayForm);
                    const ref = String(data.get('payment_reference') || '').trim();
                    if (!ref) {
                        setFlash('error', 'Enter a payment code or transaction reference.');
                        render();
                        return;
                    }
                    const db = loadDb();
                    const invoice = db.invoices.find((i) => i.id === invoiceId && i.payment_status === 'unpaid');
                    if (invoice) {
                        invoice.payment_status = 'paid';
                        invoice.payment_method = uiState.payMethod || 'UPI';
                        invoice.payment_reference = ref;
                        invoice.paid_at = new Date().toISOString();
                        saveDb(db);
                    }
                    uiState.payModalInvoiceId = null;
                    uiState.receiptModalInvoiceId = invoiceId;
                    setFlash('success', `Payment recorded (${uiState.payMethod} · ${ref}).`);
                    render();
                });
            }

            const printReceiptBtn = root.querySelector('#print-receipt-btn');
            if (printReceiptBtn) {
                printReceiptBtn.addEventListener('click', () => {
                    window.print();
                });
            }

            root.querySelectorAll('.js-refund-payment').forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (!window.confirm('Cancel / refund this payment and revert the invoice to Unpaid?')) {
                        return;
                    }
                    const invoiceId = Number(btn.getAttribute('data-invoice-id'));
                    const db = loadDb();
                    const invoice = db.invoices.find((i) => i.id === invoiceId && i.payment_status === 'paid');
                    if (invoice) {
                        invoice.payment_status = 'unpaid';
                        invoice.payment_method = null;
                        invoice.payment_reference = null;
                        invoice.paid_at = null;
                        saveDb(db);
                        uiState.receiptModalInvoiceId = null;
                        setFlash('success', `Payment cancelled / refunded for ${invoice.invoice_number}. Invoice is now unpaid.`);
                    }
                    render();
                });
            });
        }

        if (route === 'reports') {
            const filterForm = root.querySelector('#report-filter-form');
            if (filterForm) {
                filterForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const data = new FormData(filterForm);
                    const from = String(data.get('from') || '');
                    const to = String(data.get('to') || '');
                    if (!parseLocalDate(from) || !parseLocalDate(to) || from > to) {
                        setFlash('error', 'Choose a valid date range where From is on or before To.');
                        render();
                        return;
                    }
                    uiState.reportFrom = from;
                    uiState.reportTo = to;
                    render();
                });
            }
        }

        if (route === 'career_location') {
            const careerForm = root.querySelector('#career-objective-form');
            if (careerForm) {
                careerForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const data = new FormData(careerForm);
                    const careerObjective = String(data.get('career_objective') || '').trim();
                    if (!careerObjective) {
                        setFlash('error', 'Enter a career objective.');
                        render();
                        return;
                    }
                    const db = loadDb();
                    db.settings = {
                        ...getHotelSettings(db),
                        career_objective: careerObjective
                    };
                    saveDb(db);
                    setFlash('success', 'Career objective updated.');
                    render();
                });
            }

            const locationForm = root.querySelector('#location-details-form');
            if (locationForm) {
                locationForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const data = new FormData(locationForm);
                    const address = String(data.get('address') || '').trim();
                    const locationDescription = String(data.get('location_description') || '').trim();
                    if (!address || !locationDescription) {
                        setFlash('error', 'Enter both an address and location overview.');
                        render();
                        return;
                    }
                    const db = loadDb();
                    db.settings = {
                        ...getHotelSettings(db),
                        address,
                        location_description: locationDescription
                    };
                    saveDb(db);
                    setFlash('success', 'Location details updated.');
                    render();
                });
            }
        }

        if (route === 'hotel_details') {
            const hotelForm = root.querySelector('#hotel-details-form');
            if (hotelForm) {
                hotelForm.addEventListener('submit', (event) => {
                    event.preventDefault();
                    const data = new FormData(hotelForm);
                    const hotelName = String(data.get('hotel_name') || '').trim();
                    const tagline = String(data.get('tagline') || '').trim();
                    const phone = String(data.get('phone') || '').trim();
                    const email = String(data.get('email') || '').trim();
                    const address = String(data.get('address') || '').trim();
                    const locationDescription = String(data.get('location_description') || '').trim();
                    const careerObjective = String(data.get('career_objective') || '').trim();
                    const gstNumber = String(data.get('gst_number') || '').trim().toUpperCase();
                    const checkinTime = String(data.get('checkin_time') || '').trim();
                    const checkoutTime = String(data.get('checkout_time') || '').trim();
                    const upiId = String(data.get('upi_id') || '').trim();
                    const payeeName = String(data.get('payee_name') || '').trim();

                    if (!hotelName || !upiId || !upiId.includes('@') || !payeeName || (email !== '' && !isValidEmail(email))) {
                        setFlash('error', 'Enter a valid hotel name, email (if provided), UPI ID, and payee name.');
                        render();
                        return;
                    }

                    const db = loadDb();
                    db.settings = {
                        hotel_name: hotelName,
                        tagline: tagline || 'HOTEL MANAGEMENT',
                        phone,
                        email,
                        address,
                        location_description: locationDescription,
                        career_objective: careerObjective,
                        gst_number: gstNumber,
                        checkin_time: checkinTime || '12:00 PM',
                        checkout_time: checkoutTime || '11:00 AM',
                        upi_id: upiId,
                        payee_name: payeeName
                    };
                    saveDb(db);
                    setFlash('success', 'Hotel details saved.');
                    render();
                });
            }
        }
    }

    function render() {
        const root = document.getElementById('app-root');
        const db = loadDb();
        const admin = getCurrentAdmin(db);
        const route = getCurrentRoute();
        const flash = consumeFlash();

        const hotel = getHotelSettings(db);

        if (isLoginStandalonePage()) {
            if (admin) {
                window.location.replace('index.html#dashboard');
                return;
            }
            if (route === 'register') uiState.authTab = 'register';
            else if (route === 'reset') uiState.authTab = 'reset';
            document.title = `Admin Login | ${hotel.hotel_name}`;
            syncStandaloneLoginDom(db, flash);
            bindEvents('login');
            return;
        }

        if (!admin) {
            const target = route === 'setup' ? 'login.html#register' : 'login.html';
            window.location.replace(target);
            document.title = `Admin Login | ${hotel.hotel_name}`;
            root.innerHTML = renderLoginPage(db, flash);
            bindEvents('login');
            return;
        }

        const appRoute = PAGE_TITLES[route] ? route : 'dashboard';
        if (appRoute !== 'billing') {
            uiState.payModalInvoiceId = null;
            uiState.receiptModalInvoiceId = null;
        }
        root.innerHTML = renderAppShell(db, admin, appRoute, flash);
        bindEvents(appRoute);
    }

    async function ensureDefaultAdmin() {
        const db = loadDb();
        if (db.admins.length === 0) {
            db.admins.push({
                id: db.nextIds.admins++,
                username: 'admin',
                password_hash: await hashPassword('Admin@123456'),
                created_at: new Date().toISOString(),
                last_login_at: null
            });
            db.login_attempts = db.login_attempts.filter((a) => a.username !== 'admin');
            saveDb(db);
        }
    }

    window.addEventListener('hashchange', render);
    window.addEventListener('DOMContentLoaded', async () => {
        await ensureDefaultAdmin();
        render();
    });
})();
