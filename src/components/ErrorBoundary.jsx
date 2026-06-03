import { Component } from 'react'
import { Navigate } from 'react-router-dom'

export default class ErrorBoundary extends Component {
  state = { crashed: false }

  static getDerivedStateFromError() {
    return { crashed: true }
  }

  render() {
    if (this.state.crashed) return <Navigate to="/" replace />
    return this.props.children
  }
}
