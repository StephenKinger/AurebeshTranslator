export default function About() {
  return (
    <article className="about-page">
      <h1>About</h1>
      <h2>How the Aurebesh Translator works</h2>
      <p>
        This translator displays your text using the Aurebesh alphabet from Star Wars.
        You can generate an image of your text and download it as a PNG.
        This is an alphabet conversion using a font, not a language translation.
        Your text stays in your browser and is not sent to a server.
      </p>
      <h2>Who am I?</h2>
      <p>
        I am Stephen Kinger, a French software engineer, even if my name seems to be American.
        I made this translator because I could not find one that could generate an image
        from the text I entered, and also for fun.
      </p>
      <p>
        You can find the source code on{' '}
        <a href="https://github.com/StephenKinger/AurebeshTranslator">GitHub</a>.
      </p>
      <h2>Technologies and credits</h2>
      <p>
        Built with React, React Router, Vite, the Bootswatch Darkly theme and html2canvas.
        The original application was based on{' '}
        <a href="https://github.com/MacKentoch/react-redux-bootstrap-webpack-starter">
          MacKentoch&apos;s React starter
        </a>.
        Fonts were sourced from <a href="https://www.fontspace.com">FontSpace</a> and
        converted using <a href="https://www.font2web.com">Font2Web</a>.
      </p>
    </article>
  );
}
