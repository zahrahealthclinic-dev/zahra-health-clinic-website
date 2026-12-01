(() => {
    const grid = document.getElementById('blogGrid');
    const listing = document.getElementById('blogListing');
    const article = document.getElementById('blogArticle');
    const message = document.getElementById('blogMessage');
    const canonical = document.querySelector('link[rel="canonical"]');
    const mobile = window.matchMedia('(max-width: 768px)');
    const slug = location.pathname.split('/').filter(Boolean)[1];

    function element(tag, value) {
        const node = document.createElement(tag);
        if (value !== undefined) node.textContent = value;
        return node;
    }

    function webUrl(value) {
        if (typeof value !== 'string' || !value.trim()) return null;
        try {
            const url = new URL(value, location.origin);
            return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
        } catch {
            return null;
        }
    }

    function preparePosts(data) {
        if (!Array.isArray(data)) throw new Error('The blog file must contain an array.');
        const slugs = new Set();
        return data.map(post => {
            const { title, image, body } = post;
            const cover = webUrl(image);
            if (!title?.trim() || !body?.trim() || !cover) throw new Error('Each blog needs a title, image and body.');
            const id = post.slug || title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
                .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || slugs.has(id)) {
                throw new Error('Each blog needs a unique valid slug.');
            }
            slugs.add(id);
            return { ...post, image: cover, slug: id, url: '/blogs/' + id };
        });
    }

    // The article body supports a small Markdown subset and uses text nodes for authored content.
    function appendInline(node, value) {
        const tokens = /\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g;
        let offset = 0;
        for (const match of value.matchAll(tokens)) {
            node.append(value.slice(offset, match.index));
            const [token, label, url, strong, emphasis] = match;
            if (label) {
                const href = webUrl(url);
                if (href) {
                    const link = element('a', label);
                    link.href = href;
                    node.append(link);
                } else {
                    node.append(label);
                }
            } else {
                node.append(strong ? element('strong', strong) : element('em', emphasis));
            }
            offset = match.index + token.length;
        }
        node.append(value.slice(offset));
    }

    function formatBody(body) {
        const content = document.createDocumentFragment();
        let list = null;
        let paragraph = [];

        function appendBlock(tag, text, parent = content) {
            const block = element(tag);
            appendInline(block, text);
            parent.append(block);
        }

        function flushParagraph() {
            if (!paragraph.length) return;
            appendBlock('p', paragraph.join(' '));
            paragraph = [];
        }

        for (const source of body.split(/\r?\n/)) {
            const line = source.trim();
            const heading = /^(#{2,3})\s+(.+)$/.exec(line);
            const item = /^[-*]\s+(.+)$/.exec(line);
            if (item) {
                flushParagraph();
                if (!list) {
                    list = element('ul');
                    content.append(list);
                }
                appendBlock('li', item[1], list);
            } else if (heading || !line) {
                flushParagraph();
                list = null;
                if (heading) appendBlock('h' + heading[1].length, heading[2]);
            } else {
                list = null;
                paragraph.push(line);
            }
        }
        flushParagraph();
        return content;
    }

    function createCard(post) {
        const card = element('article');
        card.className = 'blog-card';
        const link = element('a');
        link.href = post.url;
        const cover = element('img');
        cover.src = post.image;
        cover.alt = '';
        cover.loading = 'lazy';
        cover.decoding = 'async';
        link.append(cover, element('h2', post.title));
        card.append(link);
        return card;
    }

    function showMessage(text, linkBack = false) {
        message.textContent = text;
        if (linkBack) {
            const back = element('a', 'Browse all blogs');
            back.href = '/blogs';
            message.append(' ', back);
        }
        message.hidden = false;
    }

    function showListing(posts) {
        listing.hidden = false;
        if (!posts.length) {
            showMessage('No articles are available yet.');
            return;
        }

        const pagination = document.getElementById('blogPagination');
        const previous = document.getElementById('blogPrevious');
        const next = document.getElementById('blogNext');
        const status = document.getElementById('blogPageStatus');
        let pageSize = mobile.matches ? 5 : 9;
        let page = 0;

        function render() {
            const totalPages = Math.ceil(posts.length / pageSize);
            grid.replaceChildren(...posts.slice(page * pageSize, (page + 1) * pageSize).map(createCard));
            pagination.hidden = totalPages === 1;
            previous.disabled = page === 0;
            next.disabled = page === totalPages - 1;
            status.textContent = `Page ${page + 1} of ${totalPages}`;
        }

        function turn(direction) {
            page += direction;
            render();
            grid.focus();
            grid.scrollIntoView({ block: 'start' });
        }

        previous.addEventListener('click', () => turn(-1));
        next.addEventListener('click', () => turn(1));
        mobile.addEventListener('change', event => {
            const firstPost = page * pageSize;
            pageSize = event.matches ? 5 : 9;
            page = Math.floor(firstPost / pageSize);
            render();
        });
        render();
    }

    function showArticle(post) {
        const cover = document.getElementById('blogArticleCover');
        document.getElementById('blogArticleTitle').textContent = post.title;
        cover.src = post.image;
        document.getElementById('blogArticleBody').append(formatBody(post.body));
        document.title = post.seoTitle || post.title + ' | Zahra Health Clinic';
        canonical.href = new URL(post.url, canonical.href).href;
        if (post.description) document.querySelector('meta[name="description"]').content = post.description;
        article.hidden = false;
    }

    async function load() {
        showMessage('Loading articles…');
        try {
            const response = await fetch('/data/blogs.json', { cache: 'no-cache' });
            if (!response.ok) throw new Error('Blog data could not be loaded.');
            const posts = preparePosts(await response.json());
            message.hidden = true;
            if (!slug) {
                showListing(posts);
                return;
            }
            const post = posts.find(item => item.slug === slug);
            if (post) {
                showArticle(post);
            } else {
                document.title = 'Article unavailable | Zahra Health Clinic';
                document.querySelector('meta[name="robots"]').content = 'noindex';
                showMessage('This article could not be found.', true);
            }
        } catch (error) {
            console.error(error);
            showMessage('Articles could not be loaded. Please try again in a moment.', Boolean(slug));
        }
    }

    load();
})();
