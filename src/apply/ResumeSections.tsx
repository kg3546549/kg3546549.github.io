import content from '../data/content.json';
import type { ReactNode } from 'react';
import { catalog } from '../data/projectPresentation';
import { portfolioData } from '../data/portfolioData';

const { chatbot } = content.projects;
const { career, education, military, achievements, languages, activities } = portfolioData;

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className="web-section" id={id} aria-labelledby={id + '-title'}>
    <div className="section-line"><h2 id={id + '-title'}>{title}</h2></div>
    {children}
  </section>;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return <div className="career-row"><span>{label}</span><div>{children}</div></div>;
}

export function Career() {
  return <Section id="career" title="경력사항">
    {career.map(({ company, duration, position, description, projects }, index) =>
      <Row key={index} label={duration}>
        <h3>{company} <span>{position}</span></h3>
        {catalog.some(entry => entry.key === 'chatbot') && content.career[index].chatbot && <div className="recent-service">
          <a href="#chatbot">{chatbot.duration}　{chatbot.title} ↘</a>
          <p>{content.career[index].chatbot}</p>
        </div>}
        <p>{description}</p>
        {!!projects?.length && <details className="responsibilities">
          <summary>담당 업무 {projects.length}건</summary>
          <ul className="record-list">{projects.map(text => <li key={text}>{text}</li>)}</ul>
        </details>}
      </Row>)}
  </Section>;
}

export function Credentials() {
  return <>
    <Section id="education" title="학력·병역">
      {education?.map(({ school, major, duration, status }) =>
        <Row key={school} label={duration}><h3>{school} <span>{major} {status === '3학년 재학중' ? '재학' : status}</span></h3></Row>)}
      {military?.map(({ organization, position, duration }) =>
        <Row key={organization} label={duration}><h3>{organization} <span>{position}</span></h3></Row>)}
    </Section>
    <Section id="awards" title="수상사항">
      {achievements.map(({ title, organization, date, link, youtubeLink }) =>
        <Row key={title} label={date}>
          <h3>{title.replace(/^\d{4} /, '').replace(/\s+/g, ' ')}</h3>
          <p>{organization}
            {link && <a href={link} target="_blank" rel="noreferrer">관련 기사 ↗</a>}
            {youtubeLink && <a href={youtubeLink} target="_blank" rel="noreferrer">영상 ↗</a>}
          </p>
        </Row>)}
    </Section>
    <Section id="languages" title="어학">
      {languages?.map(({ language, exam, level, description }) =>
        <Row key={language + exam} label={language === 'English' ? '영어' : language === 'Japanese' ? '일본어' : language}>
          <h3>{exam} {level}</h3>
          {description && <p>{description}</p>}
        </Row>)}
    </Section>
    <Section id="activities" title="외부활동">
      {activities?.map(({ title, duration, organization, description }) =>
        <Row key={title} label={duration}><h3>{title} <span>{organization}</span></h3><p>{description}</p></Row>)}
    </Section>
  </>;
}
