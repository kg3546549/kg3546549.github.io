import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@astryxdesign/core/Button';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Layout, LayoutContent } from '@astryxdesign/core/Layout';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VideoLink } from './ProjectVideo';
import { projectSummary } from '../data/projectPresentation';
import { portfolioData } from '../data/portfolioData';
import type { Project } from '../types/portfolio';
import './application.css';

const { profile, projects, about, career } = portfolioData;
const work = projects.filter(project => project.type === 'project');
const initialLetter = [
  about.introduction,
  '에스원에서 RF카드와 NFC·BLE 모바일카드를 함께 지원하는 카드리더를 개발했습니다. 키오스크와 POS에 리더를 연결하면서 응답이 늦거나 누락되는 경우를 다루기 위해 타임아웃과 재전송 로직을 구현했습니다.',
  '현장에서 장애가 발생하면 단말에서 남긴 기록과 실제 통신 데이터를 함께 살펴봅니다. 반복해서 확인해야 하는 과정은 로그와 패킷을 시각화하는 도구로 만들어 원인을 추적하는 데 활용했습니다.',
  '갯벌 안전시설물 프로젝트에서는 조위로 통행 시간표를 계산하는 서버부터 현장 신호등을 제어하는 펌웨어와 웹 관제 화면까지 개발했습니다. 숭실대에서는 ROS 이동 로봇에 주행 명령을 보내고 LiDAR와 카메라로 움직임을 확인하는 시스템을 구현했습니다.',
].join('\n\n');

interface DocumentProps {
  letter: string;
  target: string;
  selected: Project[];
  contact: boolean;
}

export function ApplicationDocument({ letter, target, selected, contact }: DocumentProps) {
  function heading(title: string, index?: number) {
    return (
      <header>
        <div className="paper-label">
          <span>{title}{index !== undefined && '   /   ' + (index + 1) + ' of ' + Math.ceil(selected.length / 2)}</span>
          {target && <span>{target}</span>}
        </div>
        <div className="paper-name">
          <h1>{profile.name} <small>{profile.title}</small></h1>
          {contact && <address>{profile.email}{profile.phone && <><br />{profile.phone}</>}</address>}
        </div>
        <a href={profile.github}>{profile.github.replace('https://', '')}</a>
      </header>
    );
  }

  return (
    <div className="application-paper">
      {letter && (
        <section>
          {heading('자기소개서')}
          <p className="paper-letter">{letter}</p>
          <div className="paper-block">
            <h2>주요 경력</h2>
            {career.map(job => (
              <div className="paper-job" key={job.duration}>
                <span>{job.duration}</span>
                <div><b>{job.company} · {job.position}</b><p>{job.description}</p></div>
              </div>
            ))}
          </div>
          <div className="paper-block">
            <h2>핵심 역량</h2>
            <ul>{about.highlights.map(item => <li key={item}>{item}</li>)}</ul>
          </div>
        </section>
      )}
      {Array.from({ length: Math.ceil(selected.length / 2) }, (_, page) => (
        <section key={page}>
          {heading('포트폴리오', page)}
          {selected.slice(page * 2, page * 2 + 2).map((project, offset) => (
            <article key={project.title}>
              <div className="paper-meta">
                <span>{String(page * 2 + offset + 1).padStart(2, '0')}　{project.type === 'project' ? '업무' : '개인'} 프로젝트</span>
                <span>{project.duration}</span>
              </div>
              <h2>{project.title}</h2>
              <div className="paper-summary">
                {project.readers ? (
                  <div className="paper-reader-photos">
                    {project.readers.map(({ id, photo }) => <img key={id} src={photo.src} alt={photo.alt} />)}
                  </div>
                ) : project.image && <img src={project.printImage ?? project.previewImage ?? project.image} alt="" />}
                <div>
                  <p>{project.description}</p>
                  <p className="paper-tech">{projectSummary(project)}</p>
                  {project.video && <VideoLink video={project.video} compact />}
                  {project.github && <a href={project.github}>{project.github.replace('https://', '')}</a>}
                </div>
              </div>
              <ul>{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}

export default function ApplicationExport({ open, setOpen }: { open: boolean; setOpen: (value: boolean) => void }) {
  const [mode, setMode] = useState('both');
  const [letter, setLetter] = useState(initialLetter);
  const [target, setTarget] = useState('');
  const [contact, setContact] = useState(true);
  const [selected, setSelected] = useState(work);
  const hasLetter = mode !== 'portfolio';
  const hasProjects = mode !== 'letter';
  const error = hasLetter && !letter.trim() ? '자기소개를 입력해 주세요.'
    : hasProjects && !selected.length ? '프로젝트를 한 개 이상 선택해 주세요.' : '';

  async function printDocument() {
    const images = document.querySelectorAll<HTMLImageElement>('.application-paper img');
    await Promise.allSettled([document.fonts.ready, ...Array.from(images, image => image.decode())]);
    if (document.querySelector('.application-paper')) window.print();
  }

  return (
    <>
      <Dialog className="project-dialog" width={680} maxHeight="90dvh" padding={0} isOpen={open} onOpenChange={setOpen}>
        {open && (
          <Layout
            header={<DialogHeader title="PDF 내보내기" subtitle="A4 세로 · 인쇄 창에서 ‘PDF로 저장’을 선택하세요." onOpenChange={setOpen} className="project-dialog-header" hasDivider />}
            footer={(
              <div className="export-footer">
                <span role="status">{error || (hasProjects ? '프로젝트 ' + selected.length + '개 선택 · 한 쪽에 2개씩' : '자기소개서만 출력')}</span>
                <Button label="인쇄 / PDF 저장" variant="primary" isDisabled={Boolean(error)} onClick={printDocument} />
              </div>
            )}
          >
            <LayoutContent className="detail-content">
              <div className="export-fields">
                <SegmentedControl label="문서 종류" value={mode} onChange={setMode}>
                  <SegmentedControlItem value="both" label="두 문서" />
                  <SegmentedControlItem value="letter" label="자기소개서" />
                  <SegmentedControlItem value="portfolio" label="포트폴리오" />
                </SegmentedControl>
                <TextInput label="지원처 · 직무" placeholder="비워 두면 표시하지 않습니다" value={target} onChange={setTarget} isOptional />
                <CheckboxInput label={profile.phone ? '이메일과 전화번호 포함' : '이메일 포함'} description={[profile.email, profile.phone].filter(Boolean).join(' · ')} value={contact} onChange={setContact} />
                {hasLetter && <TextArea label="자기소개" rows={8} value={letter} onChange={setLetter} description="수정한 문안과 선택 내용은 이 페이지를 새로 고칠 때까지 유지됩니다." />}
                {hasProjects && (
                  <div className="export-projects" role="group" aria-label="프로젝트 선택">
                    <div className="export-presets">
                      <strong>프로젝트</strong>
                      <Button size="sm" label="업무만" onClick={() => setSelected(work)} />
                      <Button size="sm" label="전체 선택" onClick={() => setSelected(projects)} />
                      <Button size="sm" label="모두 해제" onClick={() => setSelected([])} />
                    </div>
                    {projects.map(project => (
                      <CheckboxInput key={project.title} label={project.title} value={selected.includes(project)}
                        onChange={checked => setSelected(previous => checked
                          ? projects.filter(item => item === project || previous.includes(item))
                          : previous.filter(item => item !== project))} />
                    ))}
                  </div>
                )}
              </div>
            </LayoutContent>
          </Layout>
        )}
      </Dialog>
      {open && createPortal(
        <ApplicationDocument letter={hasLetter ? letter.trim() : ''} target={target.trim()} contact={contact} selected={hasProjects ? selected : []} />,
        document.body,
      )}
    </>
  );
}
