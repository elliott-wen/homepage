export function Profile({ profile }) {
  return (
    <section id="about">
      <h2>About Me</h2>
      <div class="identity">
        <img src={profile.photo} alt="" width="68" height="68" />
        <div><strong>{profile.name}</strong>{profile.title}</div>
      </div>
      <p>{profile.about}</p>
      <h2>Research Interests</h2>
      <ul>{profile.interests.map(it => <li key={it}>{it}</li>)}</ul>
    </section>
  );
}
