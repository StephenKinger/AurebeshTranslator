import { useRef, useState } from 'react';
import { generateTranslationImage } from '../../services/translationImage.js';

export default function Home() {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const translation = useRef(null);
  const generation = useRef(0);

  function handleChange(event) {
    generation.current += 1;
    setText(event.target.value);
    setImage('');
    setError('');
  }

  async function handleGetImage() {
    const currentGeneration = ++generation.current;
    setGenerating(true);
    setError('');
    setImage('');
    try {
      const result = await generateTranslationImage(translation.current);
      // Do not offer an outdated download if the text changed during capture.
      if (generation.current === currentGeneration) setImage(result);
    } catch {
      if (generation.current === currentGeneration) {
        setError('The image could not be generated. Please try again with a shorter text.');
      }
    } finally {
      setGenerating(false);
    }
  }

  return (
    <section className="translator-panel p-3 p-md-5 rounded" aria-labelledby="translator-title">
      <h1 id="translator-title" className="translator-title mb-4">Enter your text to translate</h1>
      <div className="row g-4 mb-4">
        <div className="col-sm-6">
          <label className="form-label translator-label" htmlFor="yourText">Text To Translate</label>
          <textarea
            id="yourText"
            rows={10}
            className="form-control source-text"
            placeholder="Enter your text to translate"
            value={text}
            onChange={handleChange}
          />
        </div>
        <div className="col-sm-6">
          <div id="translation-label" className="form-label translator-label">Text Translated in Aurebesh</div>
          <div
            id="yourTranslation"
            ref={translation}
            className="translation-output"
            role="textbox"
            aria-readonly="true"
            aria-multiline="true"
            aria-labelledby="translation-label"
            tabIndex={0}
            dir="auto"
          >
            {text || <span className="translation-placeholder">Get your text translated</span>}
          </div>
        </div>
      </div>
      <button
        type="button"
        className="btn btn-primary btn-lg w-100"
        disabled={!text.trim() || generating}
        onClick={handleGetImage}
      >
        {generating ? 'Generating image…' : 'Get Translation Image'}
      </button>
      <div aria-live="polite" className="mt-3">
        {error && <p role="alert" className="text-warning">{error}</p>}
        {image && (
          <div className="translation-image">
            <img src={image} alt="Your text translated into Aurebesh" className="img-fluid mb-3" />
            <a className="btn btn-primary btn-lg w-100" href={image} download="Aurebesh Translation.png">
              Download Image
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
