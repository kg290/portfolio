import { useEffect, useState } from "react";
import { FaGithub } from "react-icons/fa";
import { GoGitMerge, GoGitPullRequest } from "react-icons/go";
import { loadActivity, selectActivity } from "../githubActivity";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

export default function GitHubActivity({ children }) {
  const [activity, setActivity] = useState(null);
  const [filter, setFilter] = useState("recent");

  useEffect(() => {
    let live = true;
    loadActivity().then(data => { if (live) setActivity(data); });
    return () => { live = false; };
  }, []);

  const selected = activity?.source === "selected";
  const rows = activity ? selectActivity(activity.items, filter) : [];

  return (
    <section className="section panel" id="activity" aria-labelledby="activity-title">
      <div className="container">
        <div className="activity__head">
          <h2 id="activity-title">GitHub activity</h2>
          {selected ? <p>Selected contributions</p> : (
            <div className="activity__filters" role="group" aria-label="Filter pull requests">
              {["Recent", "Merged", "Open"].map(label => (
                <button key={label} type="button" disabled={!activity} aria-pressed={filter === label.toLowerCase()}
                  onClick={() => setFilter(label.toLowerCase())}>{label}</button>
              ))}
            </div>
          )}
        </div>
        <div className="activity__results" aria-live="polite" aria-busy={!activity}>
          {activity?.source === "saved" && (
            <p>Showing activity saved on {dateFormat.format(new Date(activity.checkedAt))}.</p>
          )}
          {!activity ? <p>Loading contributions…</p> : rows.length === 0 ? (
            <p>No {filter} pull requests in the latest results.</p>
          ) : (
            <ul>
              {rows.map(({ repo, number, status, title, updatedAt }) => {
                const merged = status === "merged";
                const Icon = merged ? GoGitMerge : GoGitPullRequest;
                const url = `https://github.com/${repo}`;
                return (
                  <li key={repo}>
                    <span className="activity__status"><Icon aria-hidden="true" />{merged ? "Merged" : "Open"}</span>
                    <a className="activity__repo" href={url} target="_blank" rel="noreferrer">{repo}</a>
                    <a className="activity__pr" href={`${url}/pull/${number}`} target="_blank" rel="noreferrer">
                      {title} <span>#{number}</span>
                    </a>
                    {updatedAt && <time dateTime={updatedAt}>Updated {dateFormat.format(new Date(updatedAt))}</time>}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <a className="activity__all" href="https://github.com/search?q=is%3Apr+is%3Apublic+author%3Akg290+sort%3Aupdated-desc&type=pullrequests" target="_blank" rel="noreferrer">
          <FaGithub aria-hidden="true" /> View pull requests on GitHub ↗
        </a>
        {children}
      </div>
    </section>
  );
}
