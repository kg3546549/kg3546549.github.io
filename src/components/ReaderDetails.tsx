import type { ReaderProduct } from '../types/portfolio';
import './readerDetails.css';

export function ReaderDetails({ readers }: { readers: ReaderProduct[] }) {
  return <div className="reader-details">
    {readers.map(reader => (
      <section id={reader.id} className="reader-product" key={reader.id}>
        <div>
          <h4>{reader.title}</h4>
          <figure>
            <img src={reader.photo.src} alt={reader.photo.alt} loading="lazy" decoding="async" />
            {reader.photo.manual && <figcaption>
              <a href={reader.photo.manual} target="_blank" rel="noreferrer">
                {reader.photo.model} <span>에스원 제품군 사진 ↗</span>
              </a>
            </figcaption>}
          </figure>
        </div>
        <div>
          {reader.work.map(({ id, label, text }) => (
            <div className="reader-task" id={id} key={label}>
              <h5>{label}</h5>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
    ))}
  </div>;
}
