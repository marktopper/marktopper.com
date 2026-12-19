if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue
      target.classList.add('arrive')
      observer.unobserve(target)
    }
  })
  document.querySelectorAll('article, li, .story, footer').forEach(el => observer.observe(el))
}
