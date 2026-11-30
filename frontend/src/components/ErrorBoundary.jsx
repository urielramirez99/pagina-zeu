import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { tieneError: false };
    this.reintentar = this.reintentar.bind(this);
    this.irAlInicio = this.irAlInicio.bind(this);
  }

  static getDerivedStateFromError() {
    return { tieneError: true };
  }

  componentDidCatch(error, info) {
    console.error('[Zeu Import] Error inesperado en la interfaz:', error, info);
  }

  reintentar() {
    this.setState({ tieneError: false });
  }

  irAlInicio() {
    window.location.assign('/');
  }

  render() {
    if (!this.state.tieneError) {
      return this.props.children;
    }

    const estiloContenedor = {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      background: '#0f172a',
      color: '#f8fafc',
      boxSizing: 'border-box'
    };

    const estiloCaja = {
      maxWidth: '520px',
      width: '100%',
      padding: '32px',
      borderRadius: '16px',
      background: '#1e293b',
      border: '1px solid #334155',
      textAlign: 'center'
    };

    const estiloBotonBase = {
      padding: '12px 20px',
      borderRadius: '999px',
      fontWeight: '700',
      cursor: 'pointer',
      border: '1px solid transparent'
    };

    const estiloBotonPrimario = {
      ...estiloBotonBase,
      background: '#d4af37',
      color: '#111827'
    };

    const estiloBotonSecundario = {
      ...estiloBotonBase,
      background: 'transparent',
      color: '#f8fafc',
      borderColor: '#64748b'
    };

    return (
      <div style={estiloContenedor} role="alert">
        <div style={estiloCaja}>
          <h1>Algo salió mal</h1>
          <p>
            No pudimos mostrar esta página. Podés volver a intentar o regresar al inicio.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" onClick={this.reintentar} style={estiloBotonPrimario}>
              Volver a intentar
            </button>
            <button type="button" onClick={this.irAlInicio} style={estiloBotonSecundario}>
              Regresar al inicio
            </button>
          </div>
        </div>
      </div>
    );
  }
}
