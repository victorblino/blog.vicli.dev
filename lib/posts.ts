export type Post = {
  slug: string;
  title: string;
  date: string;
  cover?: { src: string; alt: string };
  tags: string[];
  html: string;
};

// shortcut: posts de exemplo até existir a query no D1, trocar quando a API de posts chegar
export const posts: Post[] = [
  {
    slug: "como-um-mod-do-cellbit-modera",
    title: "Como um mod do Cellbit modera?",
    date: "2026-12-10",
    cover: { src: "/placeholder/capa.png", alt: "Imagem de exemplo da capa" },
    tags: ["twitch", "moderação"],
    html: `<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus, <a href="https://vicli.dev">posuere velit aliquet</a>. Donec ullamcorper nulla non metus auctor fringilla, com <code>/timeout</code> no meio do texto.</p>
<p>Vestibulum id ligula porta felis euismod semper. Cras mattis consectetur purus sit amet fermentum. Nullam quis risus eget urna mollis ornare vel eu leo.</p>
<h2>Lorem ipsum</h2>
<ul>
<li>Maecenas faucibus mollis interdum.</li>
<li>Aenean eu leo quam, pellentesque ornare sem lacinia quam venenatis vestibulum.</li>
<li>Etiam porta sem malesuada magna mollis euismod.</li>
</ul>
<pre><code>const banned = await env.DB.prepare("SELECT user_id FROM bans WHERE channel = ?").bind(channel).all();</code></pre>
<blockquote><p>Curabitur blandit tempus porttitor. Donec sed odio dui, nulla vitae elit libero.</p></blockquote>
<figure>
<img src="/placeholder/figura.png" alt="Imagem de exemplo no meio do post" width="1280" height="720">
<figcaption>Morbi leo risus, porta ac consectetur ac, vestibulum at eros.</figcaption>
</figure>
<h2>Dolor sit amet</h2>
<p>Sed posuere consectetur est at lobortis. Praesent commodo cursus magna, vel scelerisque nisl consectetur et. Duis mollis, est non commodo luctus, nisi erat porttitor ligula, eget lacinia odio sem nec elit.</p>`,
  },
  {
    slug: "deadlock-match-overlay",
    title:
      "Deadlock Match Overlay: o quão difícil é fazer uma ferramenta de um jogo em alpha",
    date: "2026-08-15",
    tags: [],
    html: `<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla vitae elit libero, a pharetra augue. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus.</p>`,
  },
];

// shortcut: conta as tags HTML como palavras, aceitável para estimar minutos
export const readingTime = (html: string) =>
  Math.max(1, Math.round(html.split(/\s+/).length / 200));
