import { Link } from '@astryxdesign/core/Link';
import type { PortfolioData } from '../types/portfolio';

export function Background({ data }: { data: PortfolioData }) {
  const { about, profile, career, education, military, achievements, languages, activities } = data;

  return (
    <>
      <section id="career" className="page-section" aria-labelledby="career-title">
        <div className="section-heading">
          <div><p className="eyebrow">경력</p><h2 id="career-title" lang="en">Experience<span>.</span></h2></div>
        </div>
        <div className="career-list">
          {career.map((entry) => (
            <article className="career-row" key={entry.position}>
              <div><p className="year">{entry.duration}</p><p className="career-company">{entry.company}</p></div>
              <div>
                <h3>{entry.position}</h3>
                <p>{entry.description}</p>
                {entry.projects && <details className="career-details"><summary>담당 업무</summary><ul>{entry.projects.map((project) => <li key={project}>{project}</li>)}</ul></details>}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="about" className="page-section" aria-labelledby="about-title">
        <div className="section-heading">
          <div><p className="eyebrow">소개</p><h2 id="about-title" lang="en">About<span>.</span></h2></div>
        </div>
        <div className="about-panel">
          <img className="portrait" src={`/${profile.avatar}`} alt={profile.name} width="160" height="160" loading="lazy" />
          <div>
            <div className="about-copy">
              {about.introduction.trim().split('\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <ul className="about-highlights">{about.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </div>

        <div className="background-grid">
          <section className="background-section" aria-labelledby="education-title">
            <h3 id="education-title">학력 및 병역</h3>
            <ul className="background-list">
              {education?.map((entry) => (
                <li key={entry.school}><p className="year">{entry.duration}</p><h4>{entry.school}</h4><p>{entry.major} · {entry.status}</p></li>
              ))}
              {military?.map((entry) => (
                <li key={entry.organization}><p className="year">{entry.duration}</p><h4>{entry.organization}</h4><p>{entry.position}</p><p>{entry.description}</p></li>
              ))}
            </ul>
          </section>
          <section id="awards" className="background-section" aria-labelledby="awards-title">
            <h3 id="awards-title">수상</h3>
            <ul className="background-list">
              {achievements.map((award) => (
                <li key={award.title}>
                  <p className="year">{award.date} · {award.organization}</p>
                  <details>
                    <summary>{award.title.replace(/\s+/g, ' ')}</summary>
                    <p>{award.description}</p>
                    <div className="detail-actions">
                      {award.link && <Link href={award.link} target="_blank" rel="noopener noreferrer">관련 기사</Link>}
                      {award.youtubeLink && <Link href={award.youtubeLink} target="_blank" rel="noopener noreferrer">영상</Link>}
                      {award.githubLink && <Link href={award.githubLink} target="_blank" rel="noopener noreferrer">GitHub</Link>}
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>
          {Boolean(activities?.length) && (
            <section id="activities" className="background-section" aria-labelledby="activities-title">
              <h3 id="activities-title">대외 활동</h3>
              <ul className="background-list">{activities?.map((item) => (
                <li key={item.title}><p className="year">{item.duration} · {item.organization}</p><h4>{item.title}</h4><p>{item.description}</p></li>
              ))}</ul>
            </section>
          )}
          {Boolean(languages?.length) && (
            <section id="languages" className="background-section" aria-labelledby="languages-title">
              <h3 id="languages-title">외국어</h3>
              <ul className="background-list">{languages?.map((item) => (
                <li key={item.language}><h4>{item.language} · {item.exam} {item.level}</h4><p>{item.description}</p></li>
              ))}</ul>
            </section>
          )}
        </div>
      </section>
    </>
  );
}
