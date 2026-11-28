function setThemeIcon() {
    const isDark = document.documentElement.classList.contains("dark");
    const sun = document.getElementById("dark-mode-toggler-sun");
    const moon = document.getElementById("dark-mode-toggler-moon");

    // Show the icon of the mode you will switch TO.
    if (sun) sun.style.display = isDark ? "block" : "none";
    if (moon) moon.style.display = isDark ? "none" : "block";
}

function toggleDarkMode() {
    const isDark = document.documentElement.classList.toggle("dark");

    try { localStorage.setItem("theme", isDark ? "dark" : "light"); } catch (e) {}
    setThemeIcon();
}

function headingLink() {
    const headings = document.querySelectorAll('article h1, article h2, article h3');

    headings.forEach(element => {
        const link = document.createElement('a');

        link.setAttribute('href', `#${element.id}`);
        link.setAttribute('aria-label', `Link to ${element.innerText}`);
        link.setAttribute('class', 'heading-anchor');
        link.innerHTML = '<i data-feather="link"></i>';
        element.insertBefore(link, element.firstChild);
            });

    feather.replace();
}

function transitionAfterPageLoad() {
    document.getElementById("body").classList.remove("no-transition");
}

function displayResults (results, store) {
    const searchResults = document.getElementById('results')
    if (results.length) {
      let resultList = ''
      // Iterate and build result list elements
      for (const n in results) {
        const item = store[results[n].ref]
        resultList += `
        <article class="card is-link group flex h-full flex-col overflow-hidden">
          <a href="${item.url}" class="block overflow-hidden no-underline">
            <img data-src="${item.image}" class="lozad h-44 w-full object-cover" alt="${item.title}'s featured image">
          </a>
          <div class="flex flex-1 flex-col p-5">
            <ul class="mb-3 flex list-none flex-wrap gap-1.5 p-0">
              ${(function() {
                let html = '';
                for (let i = 0; i < item.tagName.length; i++) {
                  html += `<li><a href="${item.tagUrl[i]}" title="${item.tagName[i]}" aria-label="Posts tagged ${item.tagName[i]}" class="no-underline"><span class="tag-pill">${item.tagName[i]}</span></a></li>`;
                }
                return html;
              })()}
            </ul>
            <a href="${item.url}" class="no-underline">
              <h2 class="mb-2 text-lg font-bold leading-snug text-ink">${item.title}</h2>
            </a>
            <p class="mb-4 flex-1 text-sm leading-relaxed text-ink-dim">${item.summary}</p>
            <div class="text-xs text-ink-dim">Updated <time datetime="${item.lastmodDate}">${item.lastmodDateWithFormat}</time></div>
          </div>
        </article>`;
      }
      searchResults.innerHTML = resultList
    } else {
      searchResults.innerHTML = '<p class="text-ink-dim">No results found.</p>'
    }
}
  
// Get the query parameter(s)
const params = new URLSearchParams(window.location.search)
const query = params.get('query')

// Perform a search if there is a query
if (query) {
    // Retain the search input in the form when displaying results
    document.getElementById('search-input').setAttribute('value', query)

    const idx = lunr(function () {
        this.ref('id')
        this.field('title', {
        boost: 15
        })
        this.field('tags')
        this.field('content', {
        boost: 10
        })

        for (const key in window.store) {
        this.add({
            id: key,
            title: window.store[key].title,
            tags: window.store[key].category,
            content: window.store[key].content
        })
        }
    })

    // Perform the search
    const results = idx.search(query)
    // Update the list with results
    displayResults(results, window.store)

    document.getElementById('search-title').innerText = 'Search Results for ' + query
}

function makeCollapsibleCollapsible() {
  var coll = document.getElementsByClassName("collapsible");
  var i;

  for (i = 0; i < coll.length; i++) {
    coll[i].addEventListener("click", function() {
      toggleCollapsible(this);
    });
  }
}

function toggleCollapsible(el) {
  el.classList.toggle("active");
  el.setAttribute("aria-expanded", el.classList.contains("active") ? "true" : "false");
  el.classList.toggle("rounded-b-lg");

  const content = el.nextElementSibling;

  content.classList.toggle("hidden");
}

function hideTocWhenClicked()
{
  var listItems = document.querySelectorAll('#TableOfContents > ul > li');

  for (let i = 0; i < listItems.length; i++) {
    listItems[i].addEventListener('click', function(e) {
      var coll = document.getElementsByClassName("collapsible");

      for (let j = 0; j < coll.length; j++) {
        toggleCollapsible(coll[j]);
      }
    })
  }
}

function collapseTocOnClickOutside() {
  document.addEventListener('click', function(e) {
    const tocContainers = document.getElementsByClassName("toc-container");

    for (let i = 0; i < tocContainers.length; i++) {
      const coll = tocContainers[i].querySelector(".collapsible");
      const content = tocContainers[i].querySelector(".collapsible + div");

      if (
        !tocContainers[i].contains(e.target) &&
        content &&
        !content.classList.contains("hidden")
      ) {
        toggleCollapsible(coll);
      }
    }
  });
}

(function() {
    transitionAfterPageLoad();
    feather.replace();
    setThemeIcon();
    headingLink();
    makeCollapsibleCollapsible();
    hideTocWhenClicked();
    collapseTocOnClickOutside();

    document
        .getElementById("hamburger-btn")
        .addEventListener("click", function () {
            var navLink = document.getElementById("nav-link");

            navLink.classList.toggle("hidden");
            navLink.classList.toggle("flex");
            this.setAttribute("aria-expanded", navLink.classList.contains("hidden") ? "false" : "true");
        });

    document
        .getElementById("dark-mode-toggler")
        .addEventListener("click", function () {
            toggleDarkMode();
        });

    const observer = window.lozad();
    observer.observe();
})();
