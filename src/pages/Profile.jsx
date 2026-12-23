// Left-hand panel: photo, name, title, research interests, a line about me.
export function Profile({ profile }) {
  return (
    <aside class="profile" id="about">
      <img class="portrait" src={profile.photo} alt={`Photo of ${profile.name}`} width="150" height="150" />
      <h2>{profile.name}</h2>
      <p class="subtitle">{profile.title}</p>
      <div class="rainbow-rule" />
      <fieldset>
        <legend>Research interests</legend>
        <ul class="interests">
          {profile.interests.map((it) => <li key={it}>{it}</li>)}
        </ul>
      </fieldset>
      <p>{profile.about}</p>
    </aside>
  );
}
