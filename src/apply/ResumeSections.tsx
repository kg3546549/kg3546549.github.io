import type { ReactNode } from 'react';
import { portfolioData } from '../data/portfolioData';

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
    {career.map(({ company, duration, position, description, projects }) =>
      <Row key={duration} label={duration}>
        <h3>{company} <span>{position}</span></h3>
        {duration === career[0].duration && <div className="recent-service">
          <a href="#chatbot">2026　현장 기술지원 AX · AI 챗봇 에이전트 개발 ↘</a>
          <p>장비별 매뉴얼과 장애 사례를 검색할 수 있도록 사내 문서를 정리했습니다. 출동·공사 인력이 질문하면 답변과 근거 문단을 함께 보여 주는 기능을 구현했습니다.</p>
        </div>}
        <p>{description}</p>
        {projects?.length && <details className="responsibilities">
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
        <Row key={school} label={duration}><h3>{school} <span>{major} {status.includes('재학') ? '재학' : status}</span></h3></Row>)}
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
        <Row key={language} label={language === 'English' ? '영어' : language === 'Japanese' ? '일본어' : language}>
          <h3>{exam} {level}</h3>
          {language === 'Japanese' && <p>{description}</p>}
        </Row>)}
    </Section>
    <Section id="activities" title="외부활동">
      {activities?.map(({ title, duration, organization, description }) =>
        <Row key={title} label={duration}><h3>{title} <span>{organization}</span></h3><p>{description}</p></Row>)}
    </Section>
  </>;
}
