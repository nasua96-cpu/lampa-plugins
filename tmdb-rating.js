(function () {
  'use strict';

  var PLUGIN_ID = 'sergey_tmdb_rating_badge';

  if (window[PLUGIN_ID]) return;
  window[PLUGIN_ID] = true;

  function addStyle() {
    if (document.getElementById(PLUGIN_ID + '_style')) return;

    var style = document.createElement('style');

    style.id = PLUGIN_ID + '_style';
    style.textContent = `
      .tmdb-rating-badge {
        display: inline-flex;
        align-items: center;
        gap: .45em;
        margin-top: .6em;
        margin-right: .6em;
        padding: .35em .65em;
        border-radius: .45em;
        background: rgba(255,255,255,.13);
        color: #fff;
        font-size: 1.05em;
        line-height: 1;
        white-space: nowrap;
      }

      .tmdb-rating-badge__label {
        opacity: .75;
        font-size: .8em;
        text-transform: uppercase;
        letter-spacing: .04em;
      }

      .tmdb-rating-badge__value {
        font-weight: 700;
      }

      .tmdb-rating-badge__votes {
        opacity: .6;
        font-size: .78em;
      }
    `;

    document.head.appendChild(style);
  }

  function parseRating(value) {
    var number = parseFloat(value);

    if (!isFinite(number) || number <= 0) return null;

    return number.toFixed(1);
  }

  function formatVotes(value) {
    var number = parseInt(value, 10);

    if (!isFinite(number) || number <= 0) return '';

    if (number >= 1000000) return (number / 1000000).toFixed(1) + 'M';
    if (number >= 1000) return (number / 1000).toFixed(1) + 'K';

    return String(number);
  }

  function getMovie(data) {
    if (!data) return null;

    return data.movie || data.card || data;
  }

  function showRating(movie, render) {
    if (!movie || !render || !render.length) return;

    var rating = parseRating(
      movie.vote_average ||
      movie.tmdb_rating ||
      movie.rating_tmdb ||
      movie.rating
    );

    var votes = formatVotes(
      movie.vote_count ||
      movie.tmdb_votes ||
      movie.votes
    );

    $('.tmdb-rating-badge', render).remove();

    if (!rating) return;

    var html =
      '<div class="tmdb-rating-badge">' +
        '<span class="tmdb-rating-badge__label">TMDb</span>' +
        '<span class="tmdb-rating-badge__value">★ ' + rating + '</span>' +
        (votes ? '<span class="tmdb-rating-badge__votes">' + votes + '</span>' : '') +
      '</div>';

    var target = $('.info__rate', render).first();

    if (target.length) {
      target.after(html);
      return;
    }

    var fallback = $(
      '.full-start-new__details, ' +
      '.full-start__details, ' +
      '.full-start-new__body, ' +
      '.full-start__body',
      render
    ).first();

    if (fallback.length) fallback.prepend(html);
  }

  function startPlugin() {
    addStyle();

    Lampa.Listener.follow('full', function (event) {
      if (!event || event.type !== 'complite') return;

      var movie = getMovie(event.data);

      var activity =
        event.object && event.object.activity
          ? event.object.activity
          : Lampa.Activity.active().activity;

      var render = activity && activity.render ? activity.render() : null;

      showRating(movie, render);
    });

    console.log('TMDb Rating Badge plugin started');
  }

  if (window.Lampa) startPlugin();
})();
