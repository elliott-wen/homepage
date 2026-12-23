// Publications, grouped by year. My name is shown in bold in each author list.
import { Fragment } from 'preact';
import { Icon } from '../components/Icon.jsx';

function Authors({ names, me }) {
  return names.map((n, i) => (
    <Fragment key={i}>{i > 0 && ', '}{n === me ? <strong>{n}</strong> : n}</Fragment>
  ));
}

export function Publications({ years, me, scholar }) {
  return (
    <div class="publications" id="publications">
      <div class="list-header">
        <Icon name="folder" />
        <h2>Publications</h2>
        <span>Full list on <a href={scholar}>Google Scholar</a></span>
      </div>
      {years.map(({ year, items }) => (
        <div key={year}>
          <h3>{year}</h3>
          <ul>
            {items.map((p) => (
              <li key={p.title}>
                <b>{p.title}</b>
                {p.award && <> <span class="award">★ {p.award}</span></>}
                <br />
                <Authors names={p.authors} me={me} />
                <br />
                <i>{p.venue}</i>
                {(p.links || []).map((l) => <Fragment key={l.url}> · <a href={l.url}>{l.label}</a></Fragment>)}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
