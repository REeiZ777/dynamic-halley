// --- STORE (State Management) ---
const Store = {
    state: {
        posts: [],
        comments: {}, // { postId: [ {user, text, date} ] }
        isAdmin: false,
        theme: 'light',
        likes: {} // { postId: count }
    },

    init() {
        // Load Posts
        const storedPosts = localStorage.getItem('miniBlogPosts');
        if (storedPosts) {
            this.state.posts = JSON.parse(storedPosts);
        } else {
            // Default initial data
            this.state.posts = this.getDefaultPosts();
        }

        // Load Comments
        const storedComments = localStorage.getItem('miniBlogComments');
        if (storedComments) this.state.comments = JSON.parse(storedComments);

        // Load Likes
        const storedLikes = localStorage.getItem('miniBlogLikes');
        if (storedLikes) this.state.likes = JSON.parse(storedLikes);

        // Load Theme
        const storedTheme = localStorage.getItem('miniBlogTheme');
        if (storedTheme) this.state.theme = storedTheme;
        this.applyTheme(this.state.theme);
    },

    save() {
        localStorage.setItem('miniBlogPosts', JSON.stringify(this.state.posts));
        localStorage.setItem('miniBlogComments', JSON.stringify(this.state.comments));
        localStorage.setItem('miniBlogLikes', JSON.stringify(this.state.likes));
        localStorage.setItem('miniBlogTheme', this.state.theme);
    },

    addPost(title, image, content) {
        const newPost = {
            id: Date.now(),
            title,
            excerpt: content.replace(/<[^>]*>?/gm, '').substring(0, 100) + '...',
            content,
            image,
            date: new Date().toLocaleDateString()
        };
        this.state.posts.unshift(newPost); // Add to top
        this.save();
        return newPost;
    },

    addComment(postId, text) {
        if (!this.state.comments[postId]) this.state.comments[postId] = [];
        this.state.comments[postId].push({
            user: "Moi",
            text,
            date: "À l'instant"
        });
        this.save();
    },

    toggleLike(postId) {
        if (!this.state.likes[postId]) this.state.likes[postId] = 0;
        this.state.likes[postId]++;
        this.save();
        return this.state.likes[postId];
    },

    toggleTheme() {
        this.state.theme = this.state.theme === 'light' ? 'dark' : 'light';
        this.applyTheme(this.state.theme);
        this.save();
    },

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const icon = document.getElementById('theme-icon');
        if (icon) {
            icon.className = theme === 'light' ? 'bi bi-moon-fill' : 'bi bi-sun-fill';
        }
    },

    getLikes(postId) {
        return this.state.likes[postId] || 0;
    },

    getDefaultPosts() {
        return [
            {
                id: 1,
                title: "L'Art du Minimalisme Numérique",
                excerpt: "Comment le design 'moins mais mieux' transforme nos interfaces quotidiennes.",
                content: `<p class="lead">Le minimalisme n'est pas l'absence de design, c'est la pureté de la fonction.</p><p>Dans un monde saturé d'informations, la clarté est le nouveau luxe.</p>`,
                image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
            },
            {
                id: 2,
                title: "L'Avenir du Web est Fluide",
                excerpt: "Pourquoi les animations et les micro-interactions définissent l'expérience utilisateur de 2025.",
                content: `<p class="lead">Une interface statique est une interface morte. Le web moderne respire et réagit.</p>`,
                image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
            },
            {
                id: 3,
                title: "Code Créatif & Canvas",
                excerpt: "Quand la programmation rencontre l'art génératif.",
                content: `<p>Avec les technologies comme WebGL et l'API Canvas, les développeurs ne sont plus limités.</p>`,
                image: "https://images.unsplash.com/photo-1550439062-609e1531270e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
            }
        ];
    }
};

// --- APP Logic ---
const app = {
    currentPostId: null,

    init: function () {
        Store.init();
        this.cacheDOM();
        this.renderHome(Store.state.posts);
        this.bindEvents();
        this.observeScroll();

        window.onpopstate = (event) => {
            if (event.state) {
                if (event.state.view === 'detail') this.showPost(event.state.id, false);
                else if (event.state.view === 'admin') this.showAdmin(false);
                else this.showHome(false);
            } else {
                this.showHome(false);
            }
        };

        // Scroll Progress Listener
        window.addEventListener('scroll', () => {
            if (!this.viewDetail.classList.contains('d-none')) {
                const scrollTop = window.scrollY;
                const docHeight = document.body.offsetHeight - window.innerHeight;
                const progress = (scrollTop / docHeight) * 100;
                document.getElementById('reading-progress').style.width = progress + '%';
            } else {
                document.getElementById('reading-progress').style.width = '0%';
            }
        });
    },

    cacheDOM: function () {
        this.viewHome = document.getElementById('view-home');
        this.viewDetail = document.getElementById('view-detail');
        this.viewAdmin = document.getElementById('view-admin');
        this.postsContainer = document.getElementById('posts-container');
        this.postTitle = document.getElementById('post-title');
        this.postImage = document.getElementById('post-image');
        this.postBody = document.getElementById('post-body');
    },

    bindEvents: function () {
        // ...
    },

    observeScroll: function () {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
    },

    showToast: function (message) {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.innerText = message;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    },

    handleSearch: function (query) {
        const term = query.toLowerCase();
        const filtered = Store.state.posts.filter(p =>
            p.title.toLowerCase().includes(term) ||
            p.excerpt.toLowerCase().includes(term)
        );
        this.renderHome(filtered);
    },

    toggleTheme: function () {
        Store.toggleTheme();
        this.showToast(Store.state.theme === 'dark' ? 'Mode Sombre Activé 🌙' : 'Mode Clair Activé ☀️');
    },

    toggleAdmin: function () {
        if (!this.viewAdmin.classList.contains('d-none')) {
            this.showHome();
        } else {
            this.showAdmin();
        }
    },

    showAdmin: function (pushState = true) {
        this.hideAllViews();
        this.viewAdmin.classList.remove('d-none');
        window.scrollTo(0, 0);
        if (pushState) history.pushState({ view: 'admin' }, '', '?admin');
    },

    createPost: function () {
        const title = document.getElementById('admin-title').value;
        const image = document.getElementById('admin-image').value || "https://source.unsplash.com/random/800x600?tech";
        const content = document.getElementById('admin-content').value;

        if (!title || !content) return alert("Titre et contenu requis !");

        Store.addPost(title, image, content);
        this.showToast("Article publié avec succès ! 🚀");

        // Reset form and go home
        document.getElementById('admin-title').value = '';
        document.getElementById('admin-content').value = '';
        this.showHome();
    },

    renderHome: function (posts) {
        this.postsContainer.innerHTML = '';
        if (posts.length === 0) {
            this.postsContainer.innerHTML = '<p class="text-center text-muted col-12">Aucun article trouvé.</p>';
            return;
        }

        posts.forEach((post, index) => {
            const col = document.createElement('div');
            const delay = index * 0.1;
            col.className = 'col-md-4 fade-up';
            col.style.transitionDelay = `${delay}s`;
            const likes = Store.getLikes(post.id);

            col.innerHTML = `
                <div class="card h-100 cursor-pointer" onclick="app.showPost(${post.id})">
                    <img src="${post.image}" class="card-img-top" alt="${post.title}">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between mb-2">
                             <span class="badge bg-light text-secondary border">Article</span>
                             <span class="text-muted small"><i class="bi bi-heart-fill text-danger me-1"></i>${likes}</span>
                        </div>
                        <h5 class="card-title">${post.title}</h5>
                        <p class="card-text text-muted flex-grow-1">${post.excerpt}</p>
                        <div class="mt-3 text-primary fw-bold small">
                            Lire l'article <i class="bi bi-arrow-right ms-1"></i>
                        </div>
                    </div>
                </div>
            `;
            this.postsContainer.appendChild(col);
        });
        this.observeScroll();
    },

    showHome: function (pushState = true) {
        this.hideAllViews();
        this.viewHome.classList.remove('d-none');
        window.scrollTo(0, 0);

        // Refresh grid in case of new posts
        this.renderHome(Store.state.posts);

        if (pushState) history.pushState({ view: 'home' }, '', 'index.html');
    },

    showPost: function (id, pushState = true) {
        const post = Store.state.posts.find(p => p.id === id);
        if (!post) return;

        this.currentPostId = id;
        this.postTitle.textContent = post.title;
        this.postImage.src = post.image;
        this.postImage.classList.remove('d-none');
        this.postBody.innerHTML = post.content;

        this.renderComments(id);

        this.hideAllViews();
        this.viewDetail.classList.remove('d-none');
        window.scrollTo(0, 0);

        if (pushState) history.pushState({ view: 'detail', id: id }, '', `?id=${id}`);
    },

    hideAllViews: function () {
        this.viewHome.classList.add('d-none');
        this.viewDetail.classList.add('d-none');
        this.viewAdmin.classList.add('d-none');
    },

    handleLike: function () {
        const newCount = Store.toggleLike(this.currentPostId);
        this.showToast(`Vous avez aimé cet article ! ❤️ (${newCount})`);

        // Update UI button if we were to add one in detail view, 
        // For now just toast feedback is enough or we could add a button.
    },

    renderComments: function (postId) {
        const list = document.getElementById('comments-list');
        list.innerHTML = '';
        const postComments = Store.state.comments[postId] || [];

        if (postComments.length === 0) {
            list.innerHTML = '<p class="text-muted text-center">Aucun commentaire pour l\'instant.</p>';
            return;
        }

        postComments.forEach(c => {
            const el = document.createElement('div');
            el.className = 'd-flex gap-3 fade-up visible';
            el.innerHTML = `
                <div class="bg-secondary text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width: 40px; height: 40px; font-size: 0.8rem;">${c.user.charAt(0)}</div>
                <div class="bg-white p-3 rounded shadow-sm w-100">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                        <span class="fw-bold small">${c.user}</span>
                        <span class="text-muted small" style="font-size: 0.75rem;">${c.date}</span>
                    </div>
                    <p class="mb-0 small">${c.text}</p>
                </div>
            `;
            list.appendChild(el);
        });
    },

    submitComment: function () {
        const input = document.getElementById('comment-input');
        const text = input.value.trim();
        if (!text) return;

        Store.addComment(this.currentPostId, text);
        input.value = '';
        this.renderComments(this.currentPostId);
        this.showToast("Commentaire ajouté ! 💬");
    }
};

document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
