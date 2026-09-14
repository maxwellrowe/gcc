function applyMatchHeights() {
	$('.match-height-row').matchHeight({
		byRow: true,
		property: 'min-height'
	});

	$('.match-height-all').matchHeight({
		byRow: false,
		property: 'min-height'
	});
}

function refreshMatchHeights() {
	$.fn.matchHeight._update();
}

$(document).ready(function () {
	applyMatchHeights();

	// Re-run once all assets finish loading to catch late-loading images in Firefox/Modern Campus.
	$(window).on('load', refreshMatchHeights);

	$('.match-height-row img, .match-height-all img').each(function () {
		if (this.complete) return;

		$(this).one('load error', refreshMatchHeights);
	});

	if (typeof imagesLoaded === 'function') {
		imagesLoaded(document.body, refreshMatchHeights);
	}
});

// Stop YT and Vimeo Videos on Modal Close
document.querySelectorAll('.video-modal').forEach(modal => {
	modal.addEventListener('hidden.bs.modal', () => {
		const iframes = modal.querySelectorAll('iframe');
			iframes.forEach(iframe => {
			const src = iframe.src;
			iframe.src = '';      // Clear to stop playback
			iframe.src = src;     // Reset to enable replay
		});
	});
});

// Data Tables
$(document).ready(function () {
	$('.datatable').DataTable({
		responsive: false,
		scrollX: true,
		paging: true,
		searching: true,
		ordering: true,
		language: {
			search: "_INPUT_",
			searchPlaceholder: "Search..."
		}
	});
});

// Datatables Fixed
$(document).ready(function () {
	$('.datatable-fixed').DataTable({
		responsive: false,
		autoWidth: false,
		scrollX: true,
		paging: true,
		searching: true,
		ordering: true,
		language: {
			search: "_INPUT_",
			searchPlaceholder: "Search..."
		}
	});
});

// Directory Data Table
$(document).ready(function () {
	const table = $('.directory-datatable').DataTable({
		responsive: true,
		paging: true,
		searching: true,
		ordering: true, // enable ordering
		order: [[0, 'asc']], // sort by first column ascending
		pageLength: 25,
		dom:
			// Top row: search left, filters placeholder right
			'<"row align-items-center mb-2"<"col-md-6"f><"col-md-6 text-md-end text-start dataTables_filters">>' +
			// Table
			'rt' +
			// Bottom row: length left, info center, pagination right
			'<"row mt-2"<"col-sm-4"l><"col-sm-4 text-center"i><"col-sm-4 text-end"p>>',
		language: {
			search: "_INPUT_",
			searchPlaceholder: "Search..."
		},
		initComplete: function () {
			$('.directory-datatable').closest('.dt-container').addClass('directory-datatable-wrapper');
			const api = this.api();
		
			api.columns([3, 4]).every(function () {
				const column = this;
				const columnIndex = column.index();
				const title = $(column.header()).text();
				const selectId = `filter-col-${columnIndex}`;
				const select = $(`
					<label for="${selectId}" class="visually-hidden">Filter ${title}</label>
					<select id="${selectId}" class="form-select form-select-sm d-inline-block me-2 me-md-0 ms-md-2 mb-1 mb-md-0" style="width: auto;">
						<option value="">Filter ${title}</option>
					</select>
				`)
				.appendTo('.dataTables_filters')
				.on('change', function () {
					const val = $(this).val();

					if (!val) {
						column.search('').draw();
						return;
					}

					// Match an individual filter item exactly, rather than searching for
					// the selected text anywhere in the cell.
					const itemSelector = columnIndex === 3 ? 'span.location' : 'li';
					column.search(function (searchString, rowData, rowIndex) {
						return $(api.cell(rowIndex, columnIndex).node())
							.find(itemSelector)
							.filter(function () {
								return $(this).text().trim() === val;
							})
							.length > 0;
					}).draw();
				});
		
				// ---- Column-specific logic ----
		
				// 1) Locations column (e.g., index 3)
				if (columnIndex === 3) {
					let values = new Set();
		
					column.nodes().each(function (cell) {
						const $cell = $(cell);
						const spans = $cell.find('span.location');
		
						if (spans.length) {
							// Get each location from spans
							spans.each(function () {
								const text = $(this).text().trim();
								if (text) values.add(text);
							});
						} else {
							// Fallback if not using spans yet:
							// try splitting on comma or line break
							const raw = $cell.text().trim();
							if (!raw) return;
		
							raw.split(/\s*[,|/]\s*/).forEach(function (part) {
								if (part) values.add(part);
							});
						}
					});
		
					Array.from(values).sort().forEach(function (d) {
						select.append(`<option value="${d}">${d}</option>`);
					});
		
				// 2) Your existing <li> logic for column 4
				} else if (columnIndex === 4) {
					let values = new Set();
		
					column.nodes().each(function (cell) {
						$(cell).find('li').each(function () {
							const text = $(this).text().trim();
							if (text) values.add(text);
						});
					});
		
					Array.from(values).sort().forEach(function (d) {
						select.append(`<option value="${d}">${d}</option>`);
					});
		
				// 3) Default behavior for other columns
				} else {
					column.data().unique().sort().each(function (d) {
						select.append(`<option value="${d}">${d}</option>`);
					});
				}
			});
		
			// existing search label cleanup...
			$('.dataTables_filter label').each(function () {
				const $label = $(this);
				const $input = $label.find('input');
		
				const inputId = 'directory-search-input';
				$input.attr('id', inputId);
		
				$label.html(`<label for="${inputId}" class="visually-hidden">Search directory</label>`).append($input);
			});
		}
		
	});
	
	// A-Z Filter
	$('#alpha-filter .alpha-letter').on('click', function (e) {
		e.preventDefault();
	
		const letter = $(this).data('letter');
		const table = $('.directory-datatable').DataTable();
	
		// Set active styling
		$('#alpha-filter .alpha-letter').removeClass('active');
		$(this).addClass('active');
	
		if (letter === 'all') {
			table.column(0).search('').draw(); // clear filter
		} else {
			const regex = '^' + letter; // match start of last name
			table.column(0).search(regex, true, false).draw();
		}
	});
});

// Swiper Carousel Anything
$('.component-carousel-anything').each(function(index, slider) {
	var $slider = $(slider);
	var slides_desktop = $slider.attr('data-desktop-items');
	var slides_tablet = $slider.attr('data-tablet-items');
	var slides_mobile = $slider.attr('data-mobile-items');
	var autoplayAttr = $slider.attr('data-autoplay');
	var autoplayEnabled = autoplayAttr === "true";

	var swiper = new Swiper(slider, {
		loop: false,
		speed: 500,
		slidesPerView: 1,
		spaceBetween: 30,
		zoom: true,
		breakpoints: {
			600: {
				slidesPerView: parseInt(slides_mobile),
			},
			992: {
				slidesPerView: parseInt(slides_tablet),
			},
			1200: {
				slidesPerView: parseInt(slides_desktop),
			},
		},
		watchOverflow: true,
		autoplay: autoplayEnabled ? {
			delay: 4000,
			pauseOnMouseEnter: true
		} : false,
		scrollbar: {
			el: ".swiper-scrollbar",
			draggable: true
		},
		navigation: {
			nextEl: ".swiper-button-next",
			prevEl: ".swiper-button-prev",
		}
	});
});

// Academic Programs Controller
document.addEventListener('DOMContentLoaded', function () {
	const searchInput = document.getElementById('ap-controller-search');
	const checkboxes = document.querySelectorAll('input.form-check-input[type="checkbox"]');
	const cards = document.querySelectorAll('.academic-program-card');

	// Debounce utility
	function debounce(func, wait) {
		let timeout;
		return function (...args) {
			clearTimeout(timeout);
			timeout = setTimeout(() => func.apply(this, args), wait);
		};
	}

	function filterCards() {
		const checkedValues = Array.from(checkboxes)
			.filter(checkbox => checkbox.checked)
			.map(checkbox => checkbox.value);
	
		const searchTerm = searchInput.value.trim().toLowerCase();
	
		let visibleCount = 0;
	
		cards.forEach(card => {
			const matchesCheckboxes = checkedValues.every(val => card.classList.contains(val));
			const matchesSearch = card.textContent.toLowerCase().includes(searchTerm);
			const shouldShow = matchesCheckboxes && (!searchTerm || matchesSearch);
	
			if (shouldShow) {
				card.style.display = 'block';
				requestAnimationFrame(() => {
					card.style.opacity = 1;
				});
				visibleCount++;
			} else {
				card.style.opacity = 0;
				setTimeout(() => {
					card.style.display = 'none';
				}, 300);
			}
		});
	
		// Show/hide no results message
		const noResultsMessage = document.getElementById('ap-controller-no-results');
		if (noResultsMessage) {
			noResultsMessage.style.display = visibleCount === 0 ? 'block' : 'none';
		}
	}

	// Event listeners
	if (searchInput) {
		searchInput.addEventListener('input', debounce(filterCards, 300));
		checkboxes.forEach(cb => cb.addEventListener('change', filterCards));
		
		// Optional: trigger filter on page load if needed
		filterCards();
	}
	
	$('#ap-controller-open-mobile').on('click', function() {
		$('#academic-programs-controller').addClass('nav-tertiary-lg-show');
	});
});

// Slide Card
function setSlideCardHeights() {
	const slideCards = document.querySelectorAll('.component-slide-card');

	slideCards.forEach(card => {
		const content = card.querySelector('.component-slide-card-content');
		if (!content) return;

		// Temporarily reset height to get correct measurement
		card.style.height = 'auto';

		// If it's visible, get height
		const cardHeight = card.offsetHeight;
		card.style.height = `${cardHeight}px`;
		card.style.overflow = 'auto';
	});
}

// Initial run
document.addEventListener('DOMContentLoaded', () => {
	setSlideCardHeights();

	// Toggle logic
	document.querySelectorAll('.component-slide-card').forEach(card => {
		const toggle = card.querySelector('.slide-card-toggle');
		if (!toggle) return;

		toggle.addEventListener('click', (e) => {
			e.preventDefault();
			card.classList.toggle('active');
		});
	});

	window.addEventListener('load', setSlideCardHeights);

	document.querySelectorAll('.component-slide-card img').forEach(image => {
		if (image.complete) return;
		image.addEventListener('load', setSlideCardHeights, { once: true });
		image.addEventListener('error', setSlideCardHeights, { once: true });
	});
});

// Responsive update
window.addEventListener('resize', () => {
	setSlideCardHeights();
});

// Photo Gallery
document.addEventListener('DOMContentLoaded', function () {
  const gallerySections = document.querySelectorAll('.component-photo-gallery');
  if (!gallerySections.length) return;

  const breakpoints = {
	xs: 0,
	sm: 576,
	md: 768,
	lg: 992
  };

  gallerySections.forEach(gallerySection => {
	const grid = gallerySection.querySelector('.isotope-grid');
	if (!grid) return;

	const items = grid.querySelectorAll('.gallery-item');
	const modalTrigger = gallerySection.querySelector('[data-bs-target]');
	const modalSelector = gallerySection.dataset.modalTarget || modalTrigger?.getAttribute('data-bs-target');
	const modal = modalSelector ? document.querySelector(modalSelector) : null;
	let iso;
	let swiper;

	function getCurrentColumns() {
	  const width = window.innerWidth;
	  if (width >= breakpoints.lg) return parseInt(gallerySection.dataset.columnsLg, 10) || 4;
	  if (width >= breakpoints.md) return parseInt(gallerySection.dataset.columnsMd, 10) || 3;
	  if (width >= breakpoints.sm) return parseInt(gallerySection.dataset.columnsSm, 10) || 2;
	  return parseInt(gallerySection.dataset.columnsXs, 10) || 1;
	}

	function updateItemWidths() {
	  const columns = getCurrentColumns();
	  const totalGutter = 10 * (columns - 1);
	  const itemWidth = `calc(${100 / columns}% - ${totalGutter / columns}px)`;

	  items.forEach(item => {
		item.style.width = itemWidth;
	  });

	  if (iso) iso.layout();
	}

	if (typeof imagesLoaded === 'function' && typeof Isotope === 'function') {
	  imagesLoaded(grid, function () {
		updateItemWidths();
		iso = new Isotope(grid, {
		  itemSelector: '.gallery-item',
		  layoutMode: 'packery',
		  packery: {
			gutter: 10
		  }
		});
	  });
	} else {
	  updateItemWidths();
	}

	window.addEventListener('resize', updateItemWidths);

	if (!modal) return;

	modal.addEventListener('shown.bs.modal', function (event) {
	  const index = parseInt(event.relatedTarget?.dataset.index || 0, 10);
	  const swiperElement = modal.querySelector('.gallery-swiper');
	  if (!swiperElement) return;

	  setTimeout(() => {
		requestAnimationFrame(() => {
		  if (swiper) {
			swiper.destroy(true, true);
		  }

		  swiper = new Swiper(swiperElement, {
			initialSlide: index,
			loop: true,
			keyboard: {
			  enabled: true,
			  onlyInViewport: false
			},
			navigation: {
			  nextEl: modal.querySelector('.swiper-button-next'),
			  prevEl: modal.querySelector('.swiper-button-prev')
			},
			pagination: {
			  el: modal.querySelector('.swiper-pagination'),
			  clickable: true
			}
		  });
		});
	  }, 100);
	});

	modal.addEventListener('hidden.bs.modal', function () {
	  if (swiper) {
		swiper.destroy(true, true);
		swiper = null;
	  }
	});
  });
});

// Accordion Expand / Collapse All
document.addEventListener('DOMContentLoaded', () => {
	// Click handlers for any toolbar inside an accordion
	document.addEventListener('click', (e) => {
		const expandBtn = e.target.closest('.accordion-expand-all');
		const collapseBtn = e.target.closest('.accordion-collapse-all');
		if (!expandBtn && !collapseBtn) return;

		const btn = expandBtn || collapseBtn;
		const accordion = btn.closest('.accordion');
		if (!accordion) return;

		const isExpand = !!expandBtn;
		const collapses = accordion.querySelectorAll(':scope .accordion-collapse');

		collapses.forEach(c => {
			const inst = bootstrap.Collapse.getOrCreateInstance(c, { toggle: false });
			isExpand ? inst.show() : inst.hide();
		});

		// Immediate pass; final state will also sync on shown/hidden events
		updateToolbarState(accordion);
	});

	// Keep buttons in sync when users open/close items manually
	document.querySelectorAll('.accordion').forEach(acc => {
		acc.addEventListener('shown.bs.collapse', () => updateToolbarState(acc));
		acc.addEventListener('hidden.bs.collapse', () => updateToolbarState(acc));
		updateToolbarState(acc);
	});

	function setDisabled(el, disabled) {
		if (!el) return;
		el.disabled = disabled;
		if (disabled) {
			el.setAttribute('disabled', 'disabled');
			el.setAttribute('aria-disabled', 'true');
			el.classList.add('disabled');   // visual parity (esp. if styles expect it)
			el.setAttribute('tabindex', '-1');
		} else {
			el.removeAttribute('disabled');
			el.setAttribute('aria-disabled', 'false');
			el.classList.remove('disabled');
			el.removeAttribute('tabindex');
		}
	}

	function updateToolbarState(accordion) {
		// Find the buttons inside THIS accordion (don't assume a specific wrapper class)
		const expandBtn   = accordion.querySelector(':scope .accordion-expand-all');
		const collapseBtn = accordion.querySelector(':scope .accordion-collapse-all');

		// If buttons aren't present, bail
		if (!expandBtn && !collapseBtn) return;

		const collapses = accordion.querySelectorAll(':scope .accordion-collapse');
		const allExpanded  = Array.from(collapses).every(c => c.classList.contains('show'));
		const allCollapsed = Array.from(collapses).every(c => !c.classList.contains('show'));

		setDisabled(expandBtn, allExpanded);
		setDisabled(collapseBtn, allCollapsed);
	}
});

// Responsive Table Helper
document.addEventListener('DOMContentLoaded', function () {
	// Select any tables you want to auto-wrap
	document.querySelectorAll('table').forEach(table => {

		// 1. If the table is already inside .table-responsive, skip it
		const parent = table.parentElement;
		if (parent && parent.classList.contains('table-responsive')) {
			return; // already wrapped — do nothing
		}

		// 2. Create the wrapper
		const wrapper = document.createElement('div');
		wrapper.className = 'table-responsive';

		// 3. Insert wrapper before the table, then move table into wrapper
		parent.insertBefore(wrapper, table);
		wrapper.appendChild(table);
	});
});
