

   
    function debounce(fn, delay) {
      let timer = null;           // holds the pending timer ID

      return function (...args) { // returns a new "smart" version of fn
        clearTimeout(timer);      // ← cancel the old timer every keystroke
        timer = setTimeout(() => {
          fn(...args);            // ← only runs when user pauses
        }, delay);
      };
    }

    const BOOKS = {
      javascript: ["JavaScript: The Good Parts","You Don't Know JS","Eloquent JavaScript","JavaScript Patterns"],
      react:      ["React in Action","Learning React","Fullstack React","The Road to React"],
      node:       ["Node.js Design Patterns","Learning Node.js","Node Cookbook","Express in Action"],
      css:        ["CSS Secrets","CSS: The Definitive Guide","CSS in Depth","CSS Animations"],
      python:     ["Learning Python","Python Crash Course","Fluent Python","Automate the Boring Stuff"],
      typescript: ["Programming TypeScript","TypeScript Deep Dive","Effective TypeScript"],
      api:        ["API Design Patterns","RESTful API Design","Designing Web APIs"],
      html:       ["HTML & CSS","Learning Web Design","HTML5: Up and Running"],
    };


 
    function searchAPI(query) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const q = query.toLowerCase().trim();
          const matches = [];

          // loop over every book list and collect matches
          for (const [topic, books] of Object.entries(BOOKS)) {
            if (topic.includes(q) || q.includes(topic)) {
              matches.push(...books);
            } else {
              books.forEach(book => {
                if (book.toLowerCase().includes(q)) matches.push(book);
              });
            }
          }

          resolve([...new Set(matches)].slice(0, 5)); // max 5, no duplicates
        }, 180); // fake network delay
      });
    }


    const searchInput  = document.getElementById('search');
    const loader       = document.getElementById('loader');
    const resultsEl    = document.getElementById('results');
    const logBox       = document.getElementById('log-box');
    const delaySlider  = document.getElementById('delay-slider');
    const delayDisplay = document.getElementById('delay-display');
    const keyCountEl   = document.getElementById('key-count');
    const apiCountEl   = document.getElementById('api-count');
    const savedCountEl = document.getElementById('saved-count');


    let keyCount = 0;
    let apiCount = 0;

    function updateStats() {
      keyCountEl.textContent  = keyCount;
      apiCountEl.textContent  = apiCount;
      savedCountEl.textContent = Math.max(0, keyCount - apiCount);
    }


    function log(message, type = 'idle') {
      // clear the placeholder on first real message
      if (logBox.querySelector('.idle') && logBox.children.length === 1) {
        logBox.innerHTML = '';
      }
      const line = document.createElement('span');
      line.className = 'log-line ' + type;
      const time = new Date().toLocaleTimeString('en', { hour12: false });
      line.textContent = `[${time}]  ${message}`;
      logBox.appendChild(line);
      logBox.scrollTop = logBox.scrollHeight; // auto-scroll to bottom
    }


    async function handleSearch(query) {
      // if box is empty, reset and stop
      if (!query.trim()) {
        resultsEl.innerHTML = '<p class="empty-msg">Start typing to see results…</p>';
        return;
      }

      // count this as one real API call
      apiCount++;
      updateStats();
      log(`🟢 API fired → "${query}"`, 'fire');

      // show spinner while waiting
      loader.style.display = 'block';

      const results = await searchAPI(query); // ← the actual "call"

      // hide spinner once done
      loader.style.display = 'none';

      // render results (or empty message)
      if (results.length === 0) {
        resultsEl.innerHTML = `<p class="empty-msg">No results for "${query}"</p>`;
      } else {
        resultsEl.innerHTML = results
          .map(book => `
            <div class="result-item">
              <span class="dot"></span>
              ${book}
            </div>
          `)
          .join('');
      }
    }


    let debouncedSearch = debounce(handleSearch, 400); // start with 400ms


    searchInput.addEventListener('input', (event) => {
      keyCount++;
      updateStats();

      const delay = parseInt(delaySlider.value);
      log(`⌨️  Keystroke → "${event.target.value}"  (fires in ${delay}ms)`, 'key');

      debouncedSearch(event.target.value);
    });


    delaySlider.addEventListener('input', () => {
      const delay = parseInt(delaySlider.value);
      delayDisplay.textContent = delay + 'ms';
      // re-wrap handleSearch with the new delay
      debouncedSearch = debounce(handleSearch, delay);
    });

