window.NC_DEMO=[{"id":"court-navy","name":"আদালত সংবাদ","width":1080,"height":1080,"background":"#0d1b33","layers":[{"type":"image","id":"photo","label":"খবরের ছবি","x":0,"y":0,"w":1080,"h":640},{"type":"rect","x":0,"y":440,"w":1080,"h":200,"locked":true,"gradient":{"angle":90,"stops":[[0,"rgba(13,27,51,0)"],[1,"#0d1b33"]]}},{"type":"logo","id":"logo","x":40,"y":36,"w":220,"h":90},{"type":"text","id":"date","text":"{date}","x":720,"y":50,"w":320,"size":32,"color":"#ffffff","weight":700,"label":"তারিখ","align":"right","shadow":{"blur":8}},{"type":"rect","x":390,"y":628,"w":300,"h":8,"locked":true,"fill":"#d9a520"},{"type":"text","id":"head1","text":"প্রথম লাইনের শিরোনাম","x":60,"y":665,"w":960,"size":68,"color":"#ffffff","weight":700,"label":"শিরোনাম — প্রথম লাইন","role":"headline","h":190},{"type":"text","id":"head2","text":"দ্বিতীয় লাইনের শিরোনাম","x":60,"y":865,"w":960,"size":52,"color":"#f5c542","weight":700,"label":"শিরোনাম — দ্বিতীয় লাইন","h":80},{"type":"rect","x":0,"y":990,"w":1080,"h":90,"locked":true,"fill":"#d9a520"},{"type":"text","id":"foot","text":"বিস্তারিত কমেন্টে","x":40,"y":1012,"w":480,"size":32,"color":"#0d1b33","weight":700,"label":"ফুটার — বাম","align":"left"},{"type":"text","id":"web","text":"www.example.com","x":560,"y":1012,"w":480,"size":32,"color":"#0d1b33","weight":700,"label":"ওয়েবসাইট","align":"right"}],"category":"সংবাদ"},{"id":"breaking-red","name":"ব্রেকিং নিউজ","width":1080,"height":1080,"background":"#ffffff","layers":[{"type":"image","id":"photo","label":"খবরের ছবি","x":0,"y":0,"w":1080,"h":700},{"type":"rect","x":0,"y":690,"w":1080,"h":390,"locked":true,"fill":"#b80f24"},{"type":"logo","id":"logo","x":40,"y":36,"w":220,"h":90},{"type":"text","id":"tag","text":"ব্রেকিং নিউজ","x":290,"y":655,"w":500,"size":46,"color":"#b80f24","weight":700,"label":"ট্যাগ","bg":{"color":"#ffffff","pad":30,"radius":10}},{"type":"text","id":"head1","text":"এখানে খবরের শিরোনাম লিখুন","x":60,"y":755,"w":960,"size":68,"color":"#ffffff","weight":700,"label":"শিরোনাম","role":"headline","h":210},{"type":"text","id":"date","text":"{date}","x":40,"y":1012,"w":480,"size":30,"color":"#ffffff","weight":700,"label":"তারিখ","align":"left"},{"type":"text","id":"web","text":"www.example.com","x":560,"y":1012,"w":480,"size":30,"color":"#ffffff","weight":700,"label":"ওয়েবসাইট","align":"right"}],"category":"সংবাদ"},{"id":"quote-portrait","name":"উক্তি কার্ড","width":1080,"height":1350,"background":"#12302b","layers":[{"type":"rect","x":0,"y":0,"w":1080,"h":1350,"locked":true,"gradient":{"angle":90,"stops":[[0,"#1d4a42"],[1,"#0a1c19"]]}},{"type":"logo","id":"logo","x":430,"y":50,"w":220,"h":90},{"type":"rect","x":320,"y":180,"w":440,"h":440,"locked":true,"fill":"#e8b84a","radius":220},{"type":"image","id":"photo","label":"ব্যক্তির ছবি","x":330,"y":190,"w":420,"h":420,"circle":true},{"type":"text","id":"quote","text":"“এখানে বক্তার উক্তিটি লিখুন”","x":90,"y":680,"w":900,"size":64,"color":"#ffffff","weight":700,"label":"উক্তি","role":"headline","h":390},{"type":"text","id":"name","text":"— বক্তার নাম","x":90,"y":1100,"w":900,"size":44,"color":"#e8b84a","weight":700,"label":"নাম"},{"type":"text","id":"role","text":"পদবি, প্রতিষ্ঠান","x":90,"y":1170,"w":900,"size":32,"color":"#c9d8d5","weight":500,"label":"পদবি"},{"type":"text","id":"date","text":"{date}","x":90,"y":1275,"w":900,"size":28,"color":"#c9d8d5","weight":500,"label":"তারিখ"}],"category":"উক্তি"}];
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));

(function(){
'use strict';
var CFG=window.NC_CONFIG||{},DEMO=window.NC_DEMO||[];
var FONTS=['Hind Siliguri','Noto Sans Bengali','Noto Serif Bengali','Anek Bangla','Baloo Da 2','Tiro Bangla','Atma','Galada','Mina'];
var $=function(id){return document.getElementById(id)};
var plan={premium:false,remaining:null,limit:3,expires:''},approved={};
function store(k,v){try{if(v===undefined)return localStorage.getItem(k)||'';localStorage.setItem(k,v)}catch(e){return ''}}
var list=[],tpl=null,orig=null,sel=null,tab='text',imgs={},cv,ctx,drag=null,repoBase='';
if(CFG.repo)CFG.repo=CFG.repo.replace(/\/+$/,'').split('/').pop().replace(/\.git$/,'');
if(CFG.user&&CFG.repo){repoBase='https://raw.githubusercontent.com/'+CFG.user+'/'+CFG.repo+'/'+(CFG.branch||'main')+'/'}

var hist=[],hi=-1,guides={};
function copy(o){if(Array.isArray(o))return o.map(copy);if(o&&typeof o==='object'){var r={},k;for(k in o)r[k]=copy(o[k]);return r}return o}
function key(o){return JSON.stringify(o,function(k,v){if(k.charAt(0)==='_')return undefined;return k==='src'&&v?v.length+v.slice(-48):v})}
function commit(){if(!tpl)return;if(hi>=0&&key(hist[hi])===key(tpl))return;hist=hist.slice(0,hi+1);hist.push(copy(tpl));if(hist.length>40)hist.shift();hi=hist.length-1;buttons();autoLater()}
function buttons(){$('undo').disabled=hi<=0;$('redo').disabled=hi>=hist.length-1;var u=$('rt-undo'),r=$('rt-redo');if(u)u.disabled=hi<=0;if(r)r.disabled=hi>=hist.length-1}
function restore(t){tpl=t;assets(t).then(function(){if(tpl!==t)return;cv.width=t.width;cv.height=t.height;if(!byId(sel))sel=null;panel();draw();buttons()})}
function step(d){if(!hist[hi+d])return;hi+=d;restore(copy(hist[hi]));autoLater()}
function fresh(t){hist=[];hi=-1;tpl=t;autoId=curItem&&curItem.id;autoBase=key(t);commit()}
function el(tag,attrs,kids){var e=document.createElement(tag),k;for(k in attrs||{}){if(k==='text')e.textContent=attrs[k];else if(k.slice(0,2)==='on')e[k]=attrs[k];else e.setAttribute(k,attrs[k])}(kids||[]).forEach(function(c){if(c)e.appendChild(c)});return e}
function clone(o){return JSON.parse(JSON.stringify(o))}
function note(t){$('msg').textContent=t||'';$('msg').hidden=!t}
function url(src){if(!src||/^(data:|blob:|https?:)/.test(src))return src;return repoBase+src.replace(/^\//,'')}
function getJSON(u){return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(r.status+' '+u);return r.json()})}
function loadImg(src){
  if(!src)return Promise.resolve(null);
  var u=url(src);
  if(imgs[u])return imgs[u].p;
  var rec=imgs[u]={im:null};
  rec.p=new Promise(function(res){var i=new Image();i.crossOrigin='anonymous';i.onload=function(){rec.im=i;res(i)};i.onerror=function(){delete imgs[u];res(null)};i.src=u});
  return rec.p;
}
function getImg(src){var r=imgs[url(src)];return r?r.im:null}
function logo(){try{return localStorage.getItem('nc_logo')||''}catch(e){return ''}}
function setLogo(v){try{localStorage.setItem('nc_logo',v)}catch(e){note('লোগো ব্রাউজারে সেভ করা গেল না (ফাইল বড় হতে পারে)')}}
function bnDate(){return new Date().toLocaleDateString('bn-BD',{day:'numeric',month:'long',year:'numeric'})}
function brand(){try{return JSON.parse(store('nc_brand'))||{}}catch(e){return {}}}
/* ---------- photo frames ---------- */
var FRAME_CAT='ফটো ফ্রেম',fgroup='';
var FRAME_ORDER=['সংগঠন','রাজনৈতিক','জন্মদিন','বিবাহ বার্ষিকী','ভালোবাসা','পোলারয়েড','সোনালি ক্লাসিক','ফুলের ফ্রেম','দিবস ও উৎসব','কোলাজ ও প্রোফাইল'];
function frames(){
  function R(x,y,w,h,fill,o){var l={type:'rect',x:x,y:y,w:w,h:h,fill:fill,locked:true,fixed:true};for(var k in o||{})l[k]=o[k];return l}
  function B(x,y,w,h,width,color,o){var l=R(x,y,w,h,color,o);l.border={width:width,color:color};delete l.fixed;return l}
  function BG(w,h,a,c1,c2){return{type:'rect',x:0,y:0,w:w,h:h,locked:true,label:'পেছনের রং',gradient:{angle:a,stops:[[0,c1],[1,c2]]}}}
  function P(x,y,w,h,o){var l={type:'image',x:x,y:y,w:w,h:h,label:'আপনার ছবি'};for(var k in o||{})l[k]=o[k];return l}
  function T(text,y,size,color,o){var l={type:'text',text:text,x:60,y:y,w:960,size:size,color:color,weight:700,label:'লেখা'};for(var k in o||{})l[k]=o[k];return l}
  function E(t,x,y,size,rot){return{type:'deco',t:t,x:x,y:y,w:size,h:size,size:size,rot:rot||0,locked:true}}
  function dots(n,colors,w,h,inner){var out=[],s=7,i=0;function r(){s=(s*16807)%2147483647;return s/2147483647}
    while(out.length<n&&i++<999){var x=r()*w,y=r()*h,d=10+r()*22;if(x>inner&&x<w-inner&&y>inner&&y<h-inner)continue;out.push(R(x,y,d,d,colors[out.length%colors.length],{radius:out.length%3?d:3}))}return out}
  function F(id,name,w,h,bg,layers){return{id:'frame-'+id,name:name,width:w,height:h,background:bg,layers:layers}}
  var S=1080;
  var base=[
    F('newyear','শুভ নববর্ষ ২০২৭',S,1350,'#0b1026',[BG(S,1350,90,'#0b1026','#2a1a5e')].concat(dots(60,['#ffd166','#ffffff','#f78fb3'],S,1350,110),[
      B(84,84,912,972,14,'#ffd166',{radius:24}),P(110,110,860,920,{radius:12}),E('🎆',30,30,120),E('🎇',930,30,120),
      T('শুভ নববর্ষ ২০২৭',1090,92,'#ffd166'),T('নতুন বছর বয়ে আনুক আনন্দ ও সাফল্য',1230,38,'#ffffff',{weight:500})])),
    F('gold','সোনালি ক্লাসিক',S,S,'#1c140a',[BG(S,S,45,'#8a6414','#f6d77a'),R(40,40,1000,1000,'#1c140a'),B(60,60,960,960,6,'#f6d77a'),
      P(100,100,880,800),B(100,100,880,800,4,'#f6d77a'),T('স্মৃতির পাতায়',920,66,'#f6d77a')]),
    F('polaroid','পোলারয়েড',S,S,'#d8c3a5',[BG(S,S,60,'#e9d8bf','#b99a77'),R(168,96,780,920,'rgba(0,0,0,.18)',{rot:4}),R(150,80,780,920,'#ffffff',{rot:-3}),
      P(190,120,700,700,{rot:-3}),T('প্রিয় মুহূর্ত',850,70,'#2b2b2b',{rot:-3,x:190,w:700}),R(450,45,180,70,'rgba(255,230,150,.75)',{rot:5})]),
    F('birthday','জন্মদিনের শুভেচ্ছা',S,1350,'#fff3f8',[BG(S,1350,90,'#ffd6e8','#d7e8ff')].concat(dots(70,['#ff4d8d','#ffb000','#3ab0ff','#7ac74f','#9b5de5'],S,1350,120),[
      R(130,230,820,820,'#ffffff',{radius:410}),P(150,250,780,780,{circle:true}),E('🎈',20,160,170,-8),E('🎈',890,190,170,10),E('🎂',90,930,150),E('🎁',850,930,150),
      T('শুভ জন্মদিন',60,110,'#d6246e'),T('আপনার নাম',1090,70,'#3b2a6b',{label:'নাম'}),T('জীবন ভরে উঠুক হাসি আর আনন্দে',1210,40,'#5a4a7a',{weight:500})])),
    F('love','ভালোবাসার ফ্রেম',S,S,'#5b0a24',[BG(S,S,90,'#8d1238','#3d0618'),P(120,110,840,800,{shape:'heart'}),E('❤️',60,70,100,-15),E('💕',900,80,120,12),E('🌹',70,880,130),E('🌹',890,880,130),
      T('ভালোবাসা অবিরাম',920,72,'#ffd9e2',{x:200,w:680})]),
    F('wedding','বিবাহ বার্ষিকী',S,1350,'#fbf6ee',[B(36,36,1008,1278,4,'#b08d57'),B(56,56,968,1238,2,'#b08d57'),P(190,250,700,820,{radius:350}),B(172,232,736,856,6,'#b08d57',{radius:368}),
      E('🌸',60,60,140),E('🌸',890,60,140),E('💍',480,1080,110),T('শুভ বিবাহ বার্ষিকী',110,74,'#7a5a2b'),T('বর ও কনের নাম',1200,56,'#3f3020',{label:'নাম'})]),
    F('eid','ঈদ মোবারক',S,1350,'#06402b',[BG(S,1350,90,'#0b6b47','#042c1e'),E('🌙',60,50,150,-10),E('⭐',230,60,60),E('⭐',820,90,70),E('🏮',910,0,150),
      P(140,330,800,760,{radius:40}),B(124,314,832,792,8,'#f2c14e',{radius:52}),T('ঈদ মোবারক',120,130,'#f2c14e'),T('তাকাব্বালাল্লাহু মিন্না ওয়া মিনকুম',1140,40,'#ffffff',{weight:500}),T('আপনার নাম',1225,56,'#f2c14e',{label:'নাম'})]),
    F('victory','বিজয় দিবস',S,S,'#006a4e',[R(190,110,700,700,'#f42a41',{radius:350}),P(225,145,630,630,{circle:true}),
      T('মহান বিজয় দিবস',840,86,'#ffffff'),T('১৬ ডিসেম্বর',970,46,'#ffe08a')]),
    F('ekushey','অমর একুশে',S,S,'#111111',[R(0,0,S,22,'#c8102e'),R(0,1058,S,22,'#c8102e'),R(720,40,300,300,'#c8102e',{radius:150,opacity:.9}),
      P(110,130,860,720),B(110,130,860,720,8,'#ffffff'),E('🌺',60,790,150),E('🌺',880,790,150),T('অমর একুশে',870,88,'#ffffff'),T('আমার ভাইয়ের রক্তে রাঙানো একুশে ফেব্রুয়ারি',985,34,'#e6e6e6',{weight:500})]),
    F('boishakh','পহেলা বৈশাখ',S,S,'#fff4e0',[R(0,0,S,120,'#c1121f'),R(0,960,S,120,'#c1121f'),R(0,120,S,18,'#f4a300'),R(0,942,S,18,'#f4a300'),
      P(160,190,760,580,{radius:30}),B(144,174,792,612,8,'#c1121f',{radius:42}),E('🌼',40,150,130),E('🌼',910,150,130),E('🪁',60,740,140,-10),E('🥁',880,740,140),
      T('শুভ নববর্ষ',810,96,'#c1121f'),T('এসো হে বৈশাখ',985,48,'#ffffff')]),
    F('flower','ফুলের ফ্রেম',S,S,'#f3f7ee',[P(110,110,860,860,{radius:430}),B(92,92,896,896,10,'#8fbf7a',{radius:448}),
      E('🌷',40,40,150,-20),E('🌻',890,40,150),E('🌺',40,890,150),E('🌸',890,890,150),E('🌿',0,470,130,-30),E('🌿',950,470,130,30),E('🦋',800,170,100,15),E('🌼',170,830,110)]),
    F('profile','গোল প্রোফাইল ফ্রেম',S,S,'#ffffff',[P(40,40,1000,1000,{circle:true}),B(22,22,1036,1036,44,'#e11d48',{radius:518}),R(200,850,680,150,'#e11d48',{radius:75,label:'ফিতার রং',fixed:false}),
      T('আমি আছি আপনাদের পাশে',875,54,'#ffffff',{x:220,w:640,h:100})]),
    F('collage3','তিন ছবির কোলাজ',S,S,'#ffffff',[P(30,30,500,900,{label:'ছবি ১'}),P(550,30,500,440,{label:'ছবি ২'}),P(550,490,500,440,{label:'ছবি ৩'}),
      T('আমাদের গল্প',955,62,'#222222')]),
    F('film','ফিল্ম স্ট্রিপ',S,1350,'#141414',[].concat((function(){var h=[];for(var y=30;y<1350;y+=90){h.push(R(30,y,50,50,'#f5f5f5',{radius:8}),R(1000,y,50,50,'#f5f5f5',{radius:8}))}return h})(),[
      P(130,40,820,390,{label:'ছবি ১'}),P(130,450,820,390,{label:'ছবি ২'}),P(130,860,820,390,{label:'ছবি ৩'}),T('স্মরণীয় দিনগুলো',1262,50,'#ffffff')]))
  ];
  var G={newyear:'দিবস ও উৎসব',eid:'দিবস ও উৎসব',victory:'দিবস ও উৎসব',ekushey:'দিবস ও উৎসব',boishakh:'দিবস ও উৎসব',birthday:'জন্মদিন',love:'ভালোবাসা',wedding:'বিবাহ বার্ষিকী',polaroid:'পোলারয়েড',gold:'সোনালি ক্লাসিক',flower:'ফুলের ফ্রেম',profile:'কোলাজ ও প্রোফাইল',collage3:'কোলাজ ও প্রোফাইল',film:'কোলাজ ও প্রোফাইল'};
  base.forEach(function(f){f.group=G[f.id.slice(6)]});
  var out=[];
  function add(group,f){f.group=group;out.push(f)}
  var H=1350;
  /* সংগঠনের ফ্রেম: nc-config.js-এর orgs থেকে। frame দিলে সেই স্বচ্ছ PNG ছবির উপরে বসে */
  (CFG.orgs||[]).forEach(function(o){
    var c=o.colors||['#0b6b47','#033222','#ffd166'],layers;
    if(o.frame)layers=[me(0,0,S,H),{type:'image',src:o.frame,x:0,y:0,w:S,h:H,zoom:1,px:0,py:0,locked:true,fixed:true}];
    else layers=[BG(S,H,90,c[0],c[1]),R(0,0,S,18,c[2]),
      P(470,45,140,140,{slot:'org-'+o.id,label:'সংগঠনের লোগো',fit:'contain',src:o.logo||''}),
      T(o.name,205,58,'#ffffff',{label:'সংগঠন',h:80}),T(o.event,295,88,c[2],{label:'অনুষ্ঠান',h:120}),
      R(233,443,614,614,c[2],{radius:307}),me(245,455,590,590,{circle:true}),
      nm(1085,66,'#ffffff'),T('পদবি ও শাখা',1175,38,c[2],{label:'পদবি',slot:'mypost'}),
      R(0,1260,S,90,c[2]),T('তারিখ ও স্থান লিখুন',1280,36,c[1],{label:'তারিখ ও স্থান',h:60})];
    var f=F('org-'+o.id,o.name+' — '+o.event,S,H,c[1],layers);f.org=true;add('সংগঠন',f);
  });
  /* রাজনৈতিক: কোনো দলের নাম বা প্রতীক নেই, ব্যবহারকারী নিজে দেবেন */
  [['green','সবুজ','#06603f','#022b1c','#e11d2e'],['red','লাল','#a50f1d','#4a050b','#0b6b47'],['blue','নীল','#12408c','#071b3d','#e8a317']].forEach(function(c){
    add('রাজনৈতিক',F('vote-'+c[0],'নির্বাচনী পোস্টার — '+c[1],S,H,c[3],[BG(S,H,90,c[2],c[3]),R(0,0,S,170,c[4],{label:'ফিতার রং',fixed:false}),
      T('দোয়া ও ভোট প্রার্থী',35,72,'#ffffff',{h:100}),P(140,210,800,720,{radius:30}),B(128,198,824,744,8,'#ffffff',{radius:40}),
      R(800,800,230,230,'#ffffff',{radius:115}),P(820,820,190,190,{circle:true,label:'মার্কার ছবি'}),
      T('প্রার্থীর নাম',990,86,'#ffffff',{label:'নাম',h:120}),T('চেয়ারম্যান পদপ্রার্থী',1120,52,'#ffe08a',{label:'পদ'}),
      R(0,1220,S,130,c[4]),T('ইউনিয়নের নাম, উপজেলা, জেলা',1255,42,'#ffffff',{label:'এলাকা',h:70})]))});
  add('রাজনৈতিক',F('greet','নেতার শুভেচ্ছা বার্তা',S,H,'#fdf8ec',[R(0,0,S,26,'#0b6b47'),R(0,1324,S,26,'#e11d2e'),T('ঈদের শুভেচ্ছা',80,100,'#0b6b47',{h:140}),
    T('দেশবাসী ও এলাকাবাসীকে জানাই আন্তরিক শুভেচ্ছা',250,42,'#333333',{weight:500,h:120}),R(225,400,630,630,'#e8a317',{radius:315}),P(240,415,600,600,{circle:true}),
    T('শুভেচ্ছান্তে',1060,40,'#8a1c22'),T('আপনার নাম',1125,70,'#111111',{label:'নাম'}),T('পদবি ও সংগঠনের নাম',1230,40,'#0b6b47',{label:'পদবি'})]));
  add('রাজনৈতিক',F('rally','জনসভার আমন্ত্রণ',S,H,'#7a0c14',[BG(S,H,90,'#b3121f','#4d060c'),T('বিশাল জনসভা',60,120,'#ffd166',{h:170}),P(90,270,900,600,{label:'বক্তার ছবি',radius:24}),
    T('প্রধান অতিথি: নাম লিখুন',900,52,'#ffffff',{label:'অতিথি'}),R(90,1000,900,230,'#ffffff',{radius:20,label:'তথ্য বক্স',fixed:false}),
    T('তারিখ ও সময় লিখুন\nস্থান লিখুন',1025,46,'#4d060c',{label:'তারিখ ও স্থান',h:180,x:110,w:860}),T('আয়োজনে: সংগঠনের নাম',1260,38,'#ffffff',{label:'আয়োজক'})]));
  add('রাজনৈতিক',F('congrats','নতুন কমিটিতে অভিনন্দন',S,H,'#0d1b33',[BG(S,H,60,'#1b3a6b','#0d1b33')].concat(dots(40,['#ffd166','#ffffff'],S,H,90),[
    T('প্রাণঢালা অভিনন্দন',80,92,'#ffd166',{h:130}),P(190,260,700,700,{radius:350}),B(170,240,740,740,10,'#ffd166',{radius:370}),
    T('নাম লিখুন',1010,76,'#ffffff',{label:'নাম'}),T('নবনির্বাচিত সাধারণ সম্পাদক',1125,46,'#ffd166',{label:'পদ'}),T('শুভেচ্ছায়: আপনার নাম',1240,36,'#dbe4ff',{label:'শুভেচ্ছায়',weight:500})])));
  add('রাজনৈতিক',F('leader','নেতা ও কর্মী',S,H,'#f4f1e8',[R(0,0,S,330,'#0b6b47',{label:'উপরের রং',fixed:false}),P(50,50,240,240,{circle:true,label:'নেতার ছবি'}),
    T('আদর্শের পথে এগিয়ে চলি',100,56,'#ffffff',{x:320,w:720,h:140,label:'স্লোগান'}),P(140,380,800,740,{radius:24}),R(0,1160,S,190,'#e11d2e',{label:'নিচের রং',fixed:false}),
    T('আপনার নাম',1185,70,'#ffffff',{label:'নাম'}),T('পদবি ও এলাকা',1285,36,'#ffffff',{label:'পদবি'})]));
  add('রাজনৈতিক',F('condole','শোক বার্তা',S,H,'#101010',[B(40,40,1000,1270,3,'#bbbbbb'),T('গভীর শোক প্রকাশ',110,88,'#ffffff',{h:130}),P(240,290,600,700),B(228,278,624,724,6,'#ffffff'),
    T('মরহুমের নাম',1035,66,'#ffffff',{label:'নাম'}),T('আমরা তাঁর বিদেহী আত্মার শান্তি কামনা করছি',1140,36,'#cfcfcf',{weight:500}),T('শোকান্তে: আপনার নাম',1230,36,'#ffffff',{label:'শোকান্তে'})]));
  add('রাজনৈতিক',F('support','সমর্থন প্রোফাইল ফ্রেম',S,S,'#ffffff',[P(40,40,1000,1000,{circle:true}),B(24,24,1032,1032,48,'#0b6b47',{radius:516,fixed:false}),R(160,830,760,170,'#e11d2e',{radius:85,label:'ফিতার রং',fixed:false}),
    T('অমুক ভাইকে ভোট দিন',855,58,'#ffffff',{x:190,w:700,h:120,label:'স্লোগান'})]));
  /* জন্মদিন */
  [['blue','নীল','#dff1ff','#b9d4ff','#1746a2'],['gold','সোনালি','#2a1d05','#0f0a02','#ffd166'],['pink','গোলাপি','#ffe3ef','#ffc2da','#b0185a']].forEach(function(c){
    add('জন্মদিন',F('bday-'+c[0],'জন্মদিন — '+c[1],S,H,c[2],[BG(S,H,90,c[2],c[3])].concat(dots(55,[c[4],'#ffb000','#3ab0ff'],S,H,110),[
      T('Happy Birthday',70,104,c[4],{h:140}),P(120,260,840,800,{radius:60}),B(104,244,872,832,8,c[4],{radius:74}),E('🎈',30,190,160,-10),E('🎈',890,190,160,10),E('🎂',60,990,140),E('🎉',880,990,140),
      T('আপনার নাম',1130,80,c[4],{label:'নাম'}),T('শুভ হোক প্রতিটি দিন',1250,40,c[4],{weight:500})])))});
  /* বিবাহ বার্ষিকী */
  [['rose','গোলাপ','#3f0d1c','#f3b6c4','🌹'],['ivory','আইভরি','#fbf7ef','#8a6a3a','💐'],['navy','রাজকীয়','#0e1a3a','#e6c36a','✨']].forEach(function(c){
    add('বিবাহ বার্ষিকী',F('anni-'+c[0],'বিবাহ বার্ষিকী — '+c[1],S,H,c[2],[B(44,44,992,1262,3,c[3]),T('শুভ বিবাহ বার্ষিকী',100,80,c[3],{h:120}),P(120,260,840,830,{radius:24}),B(104,244,872,862,5,c[3],{radius:32}),
      E(c[4],50,50,120),E(c[4],910,50,120),E('💞',480,1055,120),T('বর ও কনের নাম',1185,60,c[3],{label:'নাম'}),T('১০ম বর্ষপূর্তি',1270,34,c[3],{label:'বর্ষ',weight:500})]))});
  add('বিবাহ বার্ষিকী',F('anni-duo','বিবাহ বার্ষিকী — দুই ছবি',S,S,'#fff7f0',[T('আমাদের পথচলা',50,80,'#8a1c4a'),P(40,220,490,620,{radius:245,label:'বরের ছবি'}),P(550,220,490,620,{radius:245,label:'কনের ছবি'}),E('💍',475,780,130),T('নাম ও তারিখ',940,52,'#5a3040',{label:'নাম'})]));
  /* ভালোবাসা (হার্ট) */
  [['pink','গোলাপি হার্ট','#ffe1ea','#d6336c'],['black','কালো হার্ট','#0e0e10','#ff4d6d'],['white','সাদা হার্ট','#ffffff','#e11d48']].forEach(function(c){
    add('ভালোবাসা',F('heart-'+c[0],c[1],S,S,c[2],[P(100,90,880,840,{shape:'heart'}),E('💗',60,60,110,-15),E('💘',910,60,110,15),E('💗',80,860,90),E('💗',900,860,90),T('শুধু তোমারই',945,72,c[3])]))});
  add('ভালোবাসা',F('heart-duo','দুই হৃদয়',S,S,'#6d0f2b',[T('তুমি আর আমি',90,90,'#ffd9e2',{h:130}),P(40,300,520,500,{shape:'heart',label:'প্রথম ছবি'}),P(520,300,520,500,{shape:'heart',label:'দ্বিতীয় ছবি'}),E('🌹',470,850,140),T('চিরদিন একসাথে',1000,48,'#ffffff')]));
  /* পোলারয়েড */
  [['dark','কালো বোর্ড','#2b2b2b','#111111',3],['blue','আকাশি','#cfe8ff','#8fbce8',-2],['pink','গোলাপি','#ffd9e6','#f29bbd',4]].forEach(function(c){
    add('পোলারয়েড',F('pola-'+c[0],'পোলারয়েড — '+c[1],S,S,c[3],[BG(S,S,60,c[2],c[3]),R(150,80,780,920,'#ffffff',{rot:c[4]}),P(190,120,700,700,{rot:c[4]}),T('মনে রাখার দিন',850,66,'#2b2b2b',{x:190,w:700,rot:c[4]}),R(450,45,180,70,'rgba(255,230,150,.8)',{rot:-c[4]})]))});
  add('পোলারয়েড',F('pola-duo','দুটি পোলারয়েড',S,S,'#bfa07a',[BG(S,S,45,'#d9bf9a','#8f7150'),R(60,150,520,640,'#ffffff',{rot:-7}),P(90,180,460,480,{rot:-7,label:'ছবি ১'}),R(500,260,520,640,'#ffffff',{rot:6}),P(530,290,460,480,{rot:6,label:'ছবি ২'}),E('📌',260,100,90),E('📌',720,210,90),T('স্মৃতির অ্যালবাম',960,62,'#2b1d0e')]));
  /* সোনালি ক্লাসিক */
  [['maroon','মেরুন','#4a0f16'],['emerald','পান্না','#063b2c'],['black','কালো','#0b0b0b']].forEach(function(c){
    add('সোনালি ক্লাসিক',F('gold-'+c[0],'সোনালি — '+c[1],S,H,c[2],[B(30,30,1020,1290,10,'#d4af37'),B(58,58,964,1234,3,'#f6e27a'),P(130,150,820,900),B(116,136,848,928,14,'#d4af37'),B(96,116,888,968,3,'#f6e27a'),
      E('⚜️',480,40,110),T('সম্মাননা ও শুভেচ্ছা',1120,68,'#f6e27a'),T('আপনার নাম',1225,46,'#ffffff',{label:'নাম'})]))});
  /* ফুলের ফ্রেম */
  [['rose','গোলাপ','#fff0f3','#e5677e',['🌹','🌷','🌺','🌸']],['sun','সূর্যমুখী','#fff8dc','#e0a100',['🌻','🌼','🌻','🍃']],['lotus','পদ্ম','#eaf6f6','#3d9a8b',['🌸','🍃','🌸','🌿']]].forEach(function(c){
    var deco=[],pts=[[20,20],[180,10],[10,180],[890,20],[730,10],[900,180],[20,900],[180,910],[10,740],[890,900],[730,910],[900,740]];
    pts.forEach(function(p,i){deco.push(E(c[4][i%4],p[0],p[1],i%3?110:160,(i*37)%50-25))});
    add('ফুলের ফ্রেম',F('flora-'+c[0],'ফুল — '+c[1],S,S,c[2],[P(150,150,780,780,{radius:c[0]==='lotus'?390:40}),B(134,134,812,812,8,c[3],{radius:c[0]==='lotus'?406:52})].concat(deco)))});
  /* দলীয় ফ্রেম: লোগো ও নেতার ছবি ব্যবহারকারী দেবেন */
  function pic(x,y,d,slot,label){return P(x,y,d,d,{circle:true,slot:slot,label:label})}
  function logoSlot(x,y,d){return P(x,y,d,d,{slot:'party',label:'দলের লোগো',fit:'contain'})}
  function me(x,y,w,h,o){o=o||{};o.slot='me';return P(x,y,w,h,o)}
  function nm(y,size,color){return T('আপনার নাম',y,size,color,{label:'নাম',slot:'myname'})}
  function ps(y,size,color){return T('পদবি ও সংগঠনের নাম',y,size,color,{label:'পদবি',slot:'mypost'})}
  function ar(y,size,color){return T('ইউনিয়ন, উপজেলা, জেলা',y,size,color,{label:'এলাকা',slot:'myarea',weight:500})}
  [['green','সবুজ','#0a7a50','#033222','#e11d2e'],['red','লাল','#c1121f','#570509','#0b6b47'],['blue','নীল','#1656b8','#07204a','#f4a300']].forEach(function(c){
    add('রাজনৈতিক',F('party-'+c[0],'দলীয় পোস্টার — '+c[1],S,H,c[3],[BG(S,H,90,c[2],c[3]),
      R(30,30,190,190,'#ffffff',{radius:95}),logoSlot(50,50,150),
      R(600,40,210,210,'#ffffff',{radius:105}),pic(610,50,190,'leader1','শীর্ষ নেতার ছবি ১'),R(840,40,210,210,'#ffffff',{radius:105}),pic(850,50,190,'leader2','শীর্ষ নেতার ছবি ২'),
      T('শুভেচ্ছা ও অভিনন্দন',275,76,'#ffffff',{h:110}),me(140,400,800,620,{radius:28}),B(128,388,824,644,8,'#ffffff',{radius:38}),
      R(0,1060,S,290,c[4],{label:'নিচের রং',fixed:false}),nm(1080,76,'#ffffff'),ps(1190,42,'#ffffff'),ar(1265,36,'#ffffff')]))});
  add('রাজনৈতিক',F('three-leaders','তিন নেতার ব্যানার',S,H,'#05472f',[BG(S,H,90,'#0b6b47','#022b1c'),logoSlot(470,20,140),
    R(70,180,260,260,'#ffffff',{radius:130}),pic(80,190,240,'leader1','নেতার ছবি ১'),R(405,170,280,280,'#ffd166',{radius:140}),pic(415,180,260,'leader2','নেতার ছবি ২'),R(750,180,260,260,'#ffffff',{radius:130}),pic(760,190,240,'leader3','নেতার ছবি ৩'),
    T('আদর্শের পতাকা হাতে',490,70,'#ffd166'),me(190,620,700,500,{radius:24}),R(0,1150,S,200,'#e11d2e'),nm(1170,66,'#ffffff'),ps(1265,40,'#ffffff')]));
  add('রাজনৈতিক',F('founding','প্রতিষ্ঠাবার্ষিকী',S,H,'#fff8e8',[R(0,0,S,300,'#0b6b47',{label:'উপরের রং',fixed:false}),logoSlot(60,60,180),
    T('প্রতিষ্ঠাবার্ষিকী',100,84,'#ffffff',{x:270,w:780,h:130,label:'শিরোনাম'}),T('সকল নেতাকর্মী ও সমর্থকদের শুভেচ্ছা',340,44,'#0b6b47'),
    pic(120,430,390,'leader1','নেতার ছবি ১'),pic(570,430,390,'leader2','নেতার ছবি ২'),T('দলের নাম লিখুন',850,60,'#c1121f',{label:'দলের নাম'}),
    R(330,950,420,6,'#e8a317'),T('শুভেচ্ছান্তে',975,38,'#333333'),nm(1040,68,'#111111'),ps(1140,42,'#0b6b47'),ar(1220,36,'#555555')]));
  add('রাজনৈতিক',F('tribute','শ্রদ্ধাঞ্জলি',S,H,'#111111',[logoSlot(40,40,150),T('বিনম্র শ্রদ্ধা',70,96,'#ffffff',{h:140}),pic(190,250,700,'leader1','নেতার ছবি'),B(176,236,728,728,6,'#d4af37',{radius:364}),
    E('🌹',120,850,130),E('🌹',830,850,130),T('নেতার নাম লিখুন',1010,60,'#d4af37',{label:'নেতার নাম'}),nm(1140,48,'#ffffff'),ps(1225,36,'#cccccc')]));
  add('রাজনৈতিক',F('member','দলীয় পরিচিতি কার্ড',S,S,'#ffffff',[R(0,0,S,220,'#1656b8',{label:'উপরের রং',fixed:false}),logoSlot(40,35,150),T('দলের নাম লিখুন',60,58,'#ffffff',{x:220,w:820,h:100,label:'দলের নাম'}),
    me(330,270,420,460,{radius:24}),B(318,258,444,484,6,'#1656b8',{radius:32}),nm(770,68,'#111111'),ps(875,42,'#1656b8'),ar(945,36,'#555555'),R(0,1030,S,50,'#e11d2e')]));
  add('রাজনৈতিক',F('winner','বিজয়ীকে অভিনন্দন',S,H,'#2a0508',[BG(S,H,90,'#8d0f18','#2a0508')].concat(dots(45,['#ffd166','#ffffff'],S,H,90),[logoSlot(40,40,160),pic(860,50,170,'leader1','নেতার ছবি'),
    T('বিপুল ভোটে জয়ী হওয়ায়',230,58,'#ffffff'),T('অভিনন্দন',320,130,'#ffd166',{h:190}),pic(240,540,600,'winner','বিজয়ীর ছবি'),B(226,526,628,628,10,'#ffd166',{radius:314}),
    T('বিজয়ীর নাম ও পদ',1180,58,'#ffffff',{label:'বিজয়ী'}),T('শুভেচ্ছায়: আপনার নাম',1270,36,'#ffd9a0',{label:'শুভেচ্ছায়'})])));
  add('রাজনৈতিক',F('cover','ফেসবুক কভার',1640,624,'#06603f',[BG(1640,624,0,'#06603f','#022b1c'),P(1080,0,560,624,{slot:'me',label:'আপনার ছবি'}),
    logoSlot(50,40,130),pic(220,40,130,'leader1','নেতার ছবি ১'),pic(380,40,130,'leader2','নেতার ছবি ২'),
    T('জনগণের পাশে, সবসময়',220,76,'#ffd166',{x:50,w:990,h:120,align:'left',label:'স্লোগান'}),T('আপনার নাম',370,70,'#ffffff',{x:50,w:990,align:'left',label:'নাম',slot:'myname'}),
    T('পদবি ও সংগঠনের নাম',470,40,'#dcfce7',{x:50,w:990,align:'left',label:'পদবি',slot:'mypost'}),R(0,590,1080,34,'#e11d2e')]));
  [['red','লাল','#b3121f','#4d060c'],['green','সবুজ','#0b6b47','#022b1c'],['navy','নেভি','#14315c','#081426']].forEach(function(c){
    add('রাজনৈতিক',F('pol-news-'+c[0],'রাজনৈতিক সংবাদ — '+c[1],S,H,c[3],[P(0,0,S,780,{id:'photo',label:'খবরের ছবি'}),R(0,780,S,570,c[3],{label:'নিচের রং',fixed:false}),R(60,740,330,80,c[2],{radius:10}),
      T('রাজনীতি',750,44,'#ffffff',{x:60,w:330,label:'বিভাগ'}),T('এখানে খবরের শিরোনাম লিখুন',860,70,'#ffffff',{id:'head',x:60,w:960,h:300,label:'শিরোনাম'}),R(60,1190,960,4,'#ffd166'),
      T('{date}',1220,32,'#ffd166',{id:'date',x:60,w:620,align:'left',label:'তারিখ'}),logoSlot(890,30,150)]))});
  add('রাজনৈতিক',F('statement','নেতার বক্তব্য',S,H,'#f7f4ec',[R(0,0,S,26,'#0b6b47'),E('❝',60,70,150),T('এখানে বক্তব্যটি লিখুন',230,66,'#14213d',{id:'quote',x:90,w:900,h:420,label:'বক্তব্য'}),
    pic(365,690,350,'leader1','বক্তার ছবি'),B(352,677,376,376,8,'#0b6b47',{radius:188}),T('বক্তার নাম',1085,58,'#14213d',{label:'নাম'}),T('পদবি ও দল',1170,36,'#c1121f',{label:'পদবি'}),R(0,1324,S,26,'#e11d2e'),logoSlot(900,60,130)]));
  add('রাজনৈতিক',F('vote-symbol','ভোট প্রার্থনা (প্রতীক সহ)',S,H,'#fffdf5',[R(0,0,S,210,'#0b6b47',{label:'উপরের রং',fixed:false}),T('আসন্ন নির্বাচনে ভোট দিন',45,66,'#ffffff',{x:40,w:860,h:130,label:'শিরোনাম',id:'title'}),logoSlot(925,45,120),
    me(90,260,560,700,{radius:24}),R(700,330,300,300,'#ffffff',{radius:150}),P(725,355,250,250,{slot:'mark',label:'মার্কার ছবি',fit:'contain'}),B(700,330,300,300,10,'#e11d2e',{radius:150}),
    T('প্রতীকের নাম',660,54,'#e11d2e',{x:680,w:340,label:'প্রতীক'}),T('মার্কায় ভোট দিন',750,44,'#111111',{x:680,w:340}),R(0,1010,S,340,'#e11d2e',{label:'নিচের রং',fixed:false}),
    nm(1040,76,'#ffffff'),ps(1160,44,'#ffd166'),ar(1250,38,'#ffffff')]));
  add('রাজনৈতিক',F('victory-day','জাতীয় দিবসের শুভেচ্ছা',S,H,'#006a4e',[BG(S,H,90,'#00855f','#00382a'),R(330,110,420,420,'#f42a41',{radius:210}),P(350,130,380,380,{slot:'me',circle:true,label:'আপনার ছবি'}),
    T('মহান বিজয় দিবস',600,100,'#ffffff',{h:150,id:'title',label:'দিবসের নাম'}),T('সকল বীর শহীদদের প্রতি বিনম্র শ্রদ্ধা',780,44,'#ffd166'),R(330,900,420,6,'#f42a41'),
    T('শুভেচ্ছান্তে',935,38,'#ffffff'),nm(1010,70,'#ffffff'),ps(1120,42,'#ffd166'),ar(1200,36,'#ffffff'),logoSlot(40,40,150)]));
  add('রাজনৈতিক',F('demand','দাবি ও প্রতিবাদ',S,H,'#111111',[R(0,0,S,240,'#e11d2e',{label:'উপরের রং',fixed:false}),T('আমাদের দাবি',50,100,'#ffffff',{h:150,label:'ধরন'}),
    T('দাবিটি এখানে লিখুন',290,84,'#ffd166',{id:'head',h:300,label:'দাবি'}),P(90,620,900,480,{radius:18,label:'ছবি'}),T('তারিখ, সময় ও স্থান লিখুন',1135,40,'#ffffff',{label:'স্থান ও সময়'}),
    T('আয়োজনে: সংগঠনের নাম',1230,40,'#ffd166',{label:'আয়োজক'}),logoSlot(905,1180,130)]));
  out.forEach(function(f){if(f.group!=='রাজনৈতিক'||/condole|congrats/.test(f.id))return;var M={'নাম':'myname','পদবি':'mypost','পদ':'mypost','এলাকা':'myarea','আপনার ছবি':'me','নেতার ছবি':'leader1','মার্কার ছবি':'mark'};f.layers.forEach(function(l){if(!l.slot&&M[l.label])l.slot=M[l.label]})});
  return base.concat(out);
}

/* ---------- premium templates ---------- */
var curItem=null,offer=null,expired=false,renderPlans=function(){};
var premList=null;
function isPrem(item){return!!item&&(premList?premList.indexOf(item.id)>=0:item.premium===true||(CFG.premiumIds||[]).indexOf(item.id)>=0)}
function loadPrem(){
  if(!repoBase)return Promise.resolve(null);
  return fetch(repoBase+'premium-list.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(d){if(d&&Array.isArray(d.ids))premList=d.ids}).catch(function(){});
}
var picked=null;
function premPicker(){
  var box=$('pp-list');if(!box||!list.length)return;
  if(!picked){picked={};list.forEach(function(i){if(isPrem(i))picked[i.id]=true})}
  var q=$('pp-search').value.trim().toLowerCase();box.textContent='';
  function ids(){return list.filter(function(i){return picked[i.id]}).map(function(i){return i.id})}
  function count(){$('pp-count').textContent=bn(ids().length)}
  list.filter(function(i){return!q||(i.name+' '+(i.group||i.category||'')).toLowerCase().indexOf(q)>=0}).forEach(function(i){
    var c=el('input',{type:'checkbox',onchange:function(){picked[i.id]=this.checked;count()}});c.checked=!!picked[i.id];
    box.appendChild(el('label',{'class':'pp-row'},[c,el('span',{text:i.name}),el('small',{text:i.group||i.category||''})]));
  });
  count();
  $('pp-save').onclick=function(){saveFile(new Blob([JSON.stringify({ids:ids()},null,1)],{type:'application/json'}),'premium-list.json');$('pp-msg').textContent='ফাইলটি GitHub রিপোতে premium.txt-এর পাশে আপলোড করে Commit করুন। প্রায় ৫ মিনিটে চালু হবে।'};
  $('pp-none').onclick=function(){picked={};premPicker()};
  $('pp-search').oninput=premPicker;
}
function goOrder(){$('modal').hidden=true;location.hash='#/';setTimeout(function(){$('order').scrollIntoView({behavior:'smooth'})},60)}

/* ---------- expiry reminder ---------- */
function remind(){
  var box=$('remind');if(!box)return;
  var days=plan.premium?Math.ceil((Date.parse(plan.expires+'T23:59:59+06:00')-Date.now())/864e5):0;
  var text=plan.premium?(days<=5?'আপনার প্রিমিয়ামের মেয়াদ '+(days<=1?'আজই শেষ হচ্ছে':'আর '+bn(days)+' দিন বাকি')+'। এখনই রিনিউ করুন।':''):(expired?'আপনার প্রিমিয়ামের মেয়াদ শেষ হয়েছে। আনলিমিটেড ব্যবহার চালু রাখতে রিনিউ করুন।':'');
  box.hidden=!text;$('remind-text').textContent=text;$('remind-btn').onclick=goOrder;
}

/* ---------- offer and coupon (offer.json in the repo) ---------- */
function liveOffer(){
  if(!offer||offer.on!==true)return null;
  if(offer.until&&Date.parse(offer.until+'T23:59:59+06:00')<Date.now())return null;
  return offer;
}
function couponPercent(code){
  var o=liveOffer(),p=o?Number(o.percent):0;
  return o&&o.code&&p>0&&p<100&&clean(code)===clean(o.code)?p:0;
}
function cut(price,p){
  if(!p||!price)return price;
  var n=Number(String(price).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)}).replace(/[^0-9]/g,''));
  return n?'৳'+bn(Math.round(n*(100-p)/100)):price;
}
function offerSetup(){
  if(!repoBase)return;
  fetch(repoBase+'offer.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(d){
    offer=d;var o=liveOffer();if(!o||!o.text)return;
    $('offer').hidden=false;$('offer-text').textContent=o.text;
    $('offer-code').textContent=o.code?'কুপন: '+o.code:'';$('offer-code').hidden=!o.code;
    $('offer-btn').onclick=function(){if(o.code){$('coupon').value=o.code;renderPlans()}goOrder()};
    renderPlans();
  }).catch(function(){});
}

/* ---------- size change ---------- */
function resize(t,W,H){
  var sx=W/t.width,sy=H/t.height,g=Math.sqrt(sx*sy);
  t.layers.forEach(function(l){
    if(l.type==='text'){
      if(!l.h)l.h=l._h||l.size*(l.lineHeight||1.35)*String(l.text).split('\n').length;
      l.x*=sx;l.w*=sx;l.y*=sy;l.h*=sy;l.size*=g;return;
    }
    if(l.kw!==l.w||l.kh!==l.h){l.vw=l.w;l.vh=l.h;l.ar=l.w/l.h}
    var cx=(l.x+l.w/2)*sx,cy=(l.y+l.h/2)*sy,vw=l.vw*sx,vh=l.vh*sy,w=vw,h=vh,old=l.w;
    if(l.circle||l.shape||l.rot||l.type==='deco'||l.type==='logo'||l.fit==='contain'||(l.radius&&l.radius>=Math.min(l.w,l.h)/2-2)){w=Math.min(vw,vh*l.ar);h=w/l.ar}
    l.w=w;l.h=h;l.x=cx-w/2;l.y=cy-h/2;l.vw=vw;l.vh=vh;l.kw=w;l.kh=h;
    if(l.radius)l.radius*=w===vw&&h===vh?g:w/old;
    if(l.border)l.border.width*=g;
    if(l.type==='deco')l.size*=w/old;
  });
  t.width=W;t.height=H;
}
function changeSize(){
  if(!tpl||!orig)return;
  var v=$('size').value,p=v?v.split('x').map(Number):[orig.width,orig.height];
  if(p[0]===tpl.width&&p[1]===tpl.height)return;
  resize(tpl,p[0],p[1]);panel();draw();commit();
}

/* ---------- stickers and QR ---------- */
function sticker(text,color){
  var w=tpl.width,s=Math.min(w,tpl.height);
  addLayer({type:'text',label:color?'স্টিকার':'আইকন',text:text,x:w*.3,y:tpl.height*.4,w:w*.4,size:Math.round(color?s*.045:s*.11),color:'#ffffff',weight:700,font:'Hind Siliguri',bg:color?{color:color,pad:Math.round(s*.022),radius:10}:null});
}
function addQr(value){
  value=value.trim();if(!value){note('QR কোডের জন্য লিংক বা লেখা দিন');return}
  var data;
  try{
    qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];
    var q=qrcode(0,'M');q.addData(value);q.make();
    var n=q.getModuleCount(),cell=Math.ceil(480/(n+8)),c=el('canvas',{width:(n+8)*cell,height:(n+8)*cell}),x=c.getContext('2d'),i,j;
    x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';
    for(i=0;i<n;i++)for(j=0;j<n;j++)if(q.isDark(i,j))x.fillRect((j+4)*cell,(i+4)*cell,cell,cell);
    data=c.toDataURL('image/png');
  }catch(e){note('লেখাটি খুব বড়, ছোট লিংক দিন');return}
  var d=Math.round(Math.min(tpl.width,tpl.height)*.2);
  addLayer({type:'image',label:'QR কোড',src:data,fit:'contain',x:tpl.width-d-30,y:tpl.height-d-Math.round(Math.max(30,tpl.height*.11)),w:d,h:d,zoom:1,px:0,py:0});
}
var packs=null;
function loadStickers(){
  if(packs)return packs;
  document.head.appendChild(el('style',{text:'.pack{margin:6px 0}.pack summary{cursor:pointer;font-weight:600}.pack .acts{flex-wrap:wrap;max-height:220px;overflow:auto;padding:6px 0}.pic{width:76px;border:1px solid var(--line);background:#fff;border-radius:10px;padding:4px;cursor:pointer;font:inherit}.pic img{width:100%;height:52px;object-fit:contain}.pic small{display:block;font-size:11px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}'}));
  var basic={badges:[{t:'ব্রেকিং নিউজ',color:'#d90429'},{t:'🔴 লাইভ',color:'#c1121f'},{t:'আপডেট',color:'#1656b8'}],icons:[{group:'আইকন',items:['🔴','⚡','📢','📍','✅','⭐','🔥','❤️','🎉','👉']}]};
  function json(u){return fetch(u,{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
  function folder(dir){
    if(!repoBase)return Promise.resolve([]);
    return json('https://api.github.com/repos/'+CFG.user+'/'+CFG.repo+'/contents/'+dir+'?ref='+(CFG.branch||'main')).then(function(a){
      return Array.isArray(a)?a.filter(function(f){return f.type==='file'&&/\.(png|jpe?g|webp|svg)$/i.test(f.name)}).map(function(f){return{name:f.name.replace(/\.[^.]+$/,''),src:f.download_url}}):[];
    });
  }
  packs=Promise.all([repoBase?json(repoBase+'stickers.json'):null,folder('logos'),folder('stickers')]).then(function(a){
    var d=a[0]||basic;
    return{badges:d.badges||basic.badges,icons:d.icons||basic.icons,logos:a[1],images:a[2]};
  });
  return packs;
}
function putImage(item,isLogo){
  var t=tpl;
  loadImg(item.src).then(function(im){
    if(t!==tpl)return;
    if(!im){note('ছবিটি লোড হয়নি');return}
    var slots=isLogo?tpl.layers.filter(function(l){return l.slot==='party'}):[];
    if(slots.length){slotImage('party',item.src,function(x){slots.forEach(function(l){setSrc(l,x)})});return}
    var w=Math.min(tpl.width,tpl.height)*.22,h=w*(im.height||1)/(im.width||1);
    addLayer({type:'image',label:item.name,src:item.src,fit:'contain',x:tpl.width*.05,y:tpl.height*.05,w:w,h:h,zoom:1,px:0,py:0});
  });
}
function fold(title,kids,open){var d=el('details',{'class':'pack'},[el('summary',{text:title}),el('div',{'class':'acts'},kids)]);d.open=!!open;return d}
function pictures(list_,isLogo){
  return list_.map(function(i){return el('button',{type:'button','class':'pic',title:i.name,onclick:function(){putImage(i,isLogo)}},[el('img',{src:i.src,alt:i.name,loading:'lazy'}),el('small',{text:i.name})])});
}
function extraFields(p){
  var box=el('div',{'class':'field'},[el('h4',{text:'স্টিকার, আইকন ও দলীয় লোগো'}),el('p',{'class':'hint',text:'লোড হচ্ছে...'})]);
  p.appendChild(box);
  loadStickers().then(function(d){
    box.removeChild(box.lastChild);
    box.appendChild(fold('দলীয় লোগো',d.logos.length?pictures(d.logos,true):[el('p',{'class':'hint',text:'এখনো কোনো লোগো যোগ করা হয়নি। উপরের "দলের লোগো" বা "বাড়তি ছবি" থেকে নিজের ফাইল দিন।'})],false));
    if(d.images.length)box.appendChild(fold('ছবি স্টিকার',pictures(d.images,false)));
    box.appendChild(fold('লেখা স্টিকার',d.badges.map(function(b){var x=btn(b.t,function(){sticker(b.t,b.color)});x.style.cssText='background:'+b.color+';color:#fff';return x}),true));
    d.icons.forEach(function(g){box.appendChild(fold(g.group,g.items.map(function(i){return btn(i,function(){sticker(i,'')})})))});
  });
  var inp=el('input',{type:'url',placeholder:'https://... লিংক দিন'});
  p.appendChild(el('div',{'class':'field'},[el('h4',{text:'QR কোড'}),inp,el('div',{'class':'row'},[btn('QR কোড বসান',function(){addQr(inp.value)})])]));
}

/* ---------- bulk cards (premium) ---------- */
function zip(files){
  var table=[],n,k,c;for(n=0;n<256;n++){c=n;for(k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;table[n]=c>>>0}
  function crc(d){var c=~0,i;for(i=0;i<d.length;i++)c=table[(c^d[i])&255]^(c>>>8);return(~c)>>>0}
  function le(a){var o=[];a.forEach(function(v){for(var i=0;i<v[1];i++)o.push((v[0]>>>(8*i))&255)});return new Uint8Array(o)}
  var parts=[],dir=[],off=0,dirSize=0;
  files.forEach(function(f){
    var name=new TextEncoder().encode(f.name),sum=crc(f.data),len=f.data.length;
    var head=le([[0x04034b50,4],[20,2],[0,2],[0,2],[0,2],[33,2],[sum,4],[len,4],[len,4],[name.length,2],[0,2]]);
    parts.push(head,name,f.data);
    var cd=le([[0x02014b50,4],[20,2],[20,2],[0,2],[0,2],[0,2],[33,2],[sum,4],[len,4],[len,4],[name.length,2],[0,2],[0,2],[0,2],[0,2],[0,4],[off,4]]);
    dir.push(cd,name);dirSize+=cd.length+name.length;off+=head.length+name.length+len;
  });
  var end=le([[0x06054b50,4],[0,2],[0,2],[files.length,2],[files.length,2],[dirSize,4],[off,4],[0,2]]);
  return new Blob(parts.concat(dir,[end]),{type:'application/zip'});
}
function bulkCard(base,line){
  var t=copy(base),texts=t.layers.filter(function(l){return l.type==='text'&&!l.hidden}),bits=line.split('|');
  var head=texts.filter(function(l){return l.role==='headline'})[0]||texts.slice().sort(function(a,b){return b.size-a.size})[0];
  if(!head)return null;
  if(!head.h)head.h=head._h||head.size*(head.lineHeight||1.35)*2;
  head.text=bits[0].trim();
  if(bits.length>1){
    var next=texts.filter(function(l){return l!==head&&l.id==='head2'})[0]||texts.filter(function(l){return l!==head&&l.y>head.y})[0];
    if(next){if(!next.h)next.h=next._h||next.size*1.35;next.text=bits.slice(1).join('|').trim()}
  }
  return t;
}
function bulkCount(){
  var n=$('bulk-text').value.split('\n').filter(function(s){return s.trim()}).length;
  $('bulk-go').textContent=n?bn(n)+'টি কার্ড বানিয়ে ডাউনলোড করুন':'সব কার্ড ডাউনলোড করুন';
}
function bulk(){
  var msg=$('bulk-msg'),button=$('bulk-go');
  if(!tpl)return;
  if(!plan.premium){openPlans('বাল্ক কার্ড প্রিমিয়াম ব্যবহারকারীদের জন্য।');return}
  var lines=$('bulk-text').value.split('\n').map(function(s){return s.trim()}).filter(Boolean);
  if(!lines.length){msg.textContent='প্রতি লাইনে একটি করে শিরোনাম লিখুন';return}
  if(lines.length>50){msg.textContent='একবারে সর্বোচ্চ ৫০টি';return}
  var base=copy(tpl),type=$('format').value,k=Number($('scale').value),ext=type==='image/png'?'.png':'.jpg',files=[],i=0;
  button.disabled=true;
  function fail(){button.disabled=false;msg.textContent='কার্ড বানানো গেল না। সাধারণ সাইজে বা কম কার্ডে চেষ্টা করুন।'}
  (function next(){
    if(i>=lines.length){saveFile(zip(files),'newscards-'+Date.now()+'.zip');button.disabled=false;msg.textContent=bn(files.length)+'টি কার্ড ZIP ফাইলে নামানো হয়েছে';return}
    msg.textContent='তৈরি হচ্ছে '+bn(i+1)+'/'+bn(lines.length);
    var t=bulkCard(base,lines[i]);if(!t){button.disabled=false;msg.textContent='এই টেমপ্লেটে লেখার ঘর নেই';return}
    assets(t).then(function(){
      var out=el('canvas',{width:t.width*k,height:t.height*k}),c=out.getContext('2d');c.scale(k,k);render(c,t,k);
      out.toBlob(function(b){
        if(!b)return fail();
        b.arrayBuffer().then(function(a){files.push({name:'card-'+('0'+(i+1)).slice(-2)+ext,data:new Uint8Array(a)});i++;setTimeout(next,0)},fail);
      },type,.92);
    }).catch(fail);
  })();
}

function prepare(t){
  t=clone(t);
  t.layers.forEach(function(l,i){
    if(!l.id)l.id='layer'+i;
    if(l.type==='text'){l.text=String(l.text||'').replace('{date}',bnDate());l.font=l.font||'Hind Siliguri';l.size=l.size||40;l.color=l.color||'#000000';l.weight=l.weight||600}
    if(l.type==='image'){l.zoom=l.zoom||1;l.px=l.px||0;l.py=l.py||0}
    if(l.type==='logo'&&logo())l.src=logo();
    if(l.type==='logo'&&!logo())l.name=brand().name||'';
    if(l.id==='web'&&brand().site)l.text=brand().site;
    if(l.slot&&slotGet(l.slot)){if(l.type==='image')l.src=slotGet(l.slot);else if(l.type==='text')l.text=slotGet(l.slot)}
  });
  applyNews(t);
  return t;
}
/* ---------- নিউজ লিংক: শিরোনাম, ছবি ও লোগো সব টেমপ্লেটে ---------- */
function newsData(){try{return JSON.parse(store('nc_news'))||null}catch(e){return null}}
function newsSave(n){try{localStorage.setItem('nc_news',n?JSON.stringify(n):'');return true}catch(e){note('ব্রাউজারে জায়গা কম, তাই সেভ হলো না');return false}}
function newsLogo(n){return n.mode==='news'?n.logo||'':n.mode==='none'?'':logo()}
function applyNews(t){
  var n=newsData();if(!n||t.custom)return;
  var texts=t.layers.filter(function(l){return l.type==='text'&&!l.hidden&&l.id!=='date'&&l.id!=='web'&&!l.slot});
  var head=texts.filter(function(l){return l.id==='head'})[0]||texts.filter(function(l){return l.id==='head1'||l.id==='title'||l.id==='quote'})[0]||texts.slice().sort(function(a,b){return a.y-b.y})[0];
  if(n.title&&head){
    if(!head.h){
      var floor=t.height-40;t.layers.forEach(function(l){if(l!==head&&l.type==='text'&&l.y>head.y+20&&l.y<floor)floor=l.y});
      head.h=Math.max(Math.round(head.size*1.4),Math.min(floor-head.y-10,Math.round(head.size*1.35*3)));
    }
    head.text=n.title;
    if(head.id==='head1')t.layers.forEach(function(l){if(l.id==='head2')l.text=''});
  }
  if(n.image){var ph=t.layers.filter(function(l){return l.type==='image'&&(!l.slot||l.slot==='me')})[0];if(ph){ph.src=n.image;ph.zoom=1;ph.px=ph.py=0}}
  if(n.credit&&n.source){var d=t.layers.filter(function(l){return l.id==='date'})[0];if(d){d.text+='  |  সূত্র: '+n.source;d.h=d.h||Math.round(d.size*1.4)}}
  var src=newsLogo(n),slots=t.layers.filter(function(l){return l.type==='logo'||l.slot==='party'});
  slots.forEach(function(l){if(n.mode==='none'){if(l.type==='logo'){l.src='';l.name=''}}else if(src){l.src=src;if(l.type==='logo')l.name=''}});
  if(!slots.length&&src){var d2=Math.round(t.width*.13);t.layers.push({type:'image',id:'newslogo',label:'লোগো',src:src,fit:'contain',x:t.width-d2-30,y:30,w:d2,h:d2,zoom:1,px:0,py:0})}
}
function cleanTitle(x,pub){
  x=String(x||'').replace(/\s+/g,' ').trim();
  var cut=x.replace(/\s*[|\u2013\u2014]\s*[^|\u2013\u2014]{1,40}$/,'');
  if(cut.length>12)x=cut;
  if(pub&&x.slice(-pub.length-3)===' - '+pub)x=x.slice(0,-pub.length-3);
  return x;
}
function remoteImg(src,w,type){
  if(!src)return Promise.resolve('');
  return fetch('https://images.weserv.nl/?url='+encodeURIComponent(src)+'&w='+w+'&we&output='+type).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){
    return new Promise(function(res){var f=new FileReader();f.onload=function(){res(f.result)};f.onerror=function(){res('')};f.readAsDataURL(b)});
  }).catch(function(){return ''});
}
function newsFetch(link){
  return fetch('https://api.microlink.io/?url='+encodeURIComponent(link)).then(function(r){
    if(r.status===429)throw new Error('আজকের ফ্রি সীমা শেষ। শিরোনামটি নিচের ঘরে লিখে বসান।');
    if(!r.ok)throw new Error('এই লিংক থেকে খবর পড়া গেল না। শিরোনামটি নিচের ঘরে লিখে বসান।');
    return r.json();
  }).then(function(j){
    var d=j.data||{},host=new URL(link).hostname.replace(/^www\./,''),title=cleanTitle(d.title,d.publisher);
    if(!title)throw new Error('শিরোনাম পাওয়া যায়নি। নিচের ঘরে লিখে বসান।');
    return Promise.all([remoteImg(d.image&&d.image.url,1200,'jpg'),remoteImg(d.logo&&d.logo.url,400,'png')]).then(function(a){return{title:title,image:a[0],logo:a[1],source:d.publisher||host}});
  });
}
var newsEl=null;
function newsBox(){
  if(newsEl){newsEl.sync();return newsEl}
  var link=el('input',{type:'url',placeholder:'খবরের লিংক এখানে পেস্ট করুন (https://...)'}),head=el('textarea',{rows:'2',placeholder:'অথবা শিরোনাম নিজে লিখুন'});
  var mode=el('select'),credit=el('input',{type:'checkbox'}),photo=el('input',{type:'checkbox'}),msg=el('p',{role:'status'});
  [['mine','আমার লোগো'],['news','খবরের সাইটের লোগো'],['none','লোগো ছাড়া']].forEach(function(o){mode.appendChild(el('option',{value:o[0],text:o[1]}))});
  var file=el('input',{type:'file',accept:'image/*'});
  file.onchange=function(){var f=file.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){var k=Math.min(1,400/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);setLogo(c.toDataURL('image/png'));mode.value='mine';msg.textContent='লোগো সেভ হয়েছে। এবার “সব টেমপ্লেটে বসান” চাপুন।'};i.src=r.result};r.readAsDataURL(f)};
  function commitNews(n){
    n.mode=mode.value;n.credit=credit.checked;
    if(!newsSave(n))return;
    route();msg.textContent='✅ সব টেমপ্লেটে বসানো হয়েছে'+(n.mode==='news'&&!n.logo?' (ওই সাইটের লোগো পাওয়া যায়নি)':n.mode==='mine'&&!logo()?' (আপনার লোগো এখনো দেওয়া হয়নি)':'')+'। এখন যেকোনো টেমপ্লেট খুলুন।';
  }
  var go=el('button',{type:'button','class':'btn',text:'লিংক থেকে আনুন',onclick:function(){
    var u=link.value.trim();if(!/^https?:\/\/\S+\.\S+/i.test(u)){msg.textContent='সঠিক লিংক দিন';return}
    go.disabled=true;msg.textContent='খবর আনা হচ্ছে…';
    newsFetch(u).then(function(n){if(!photo.checked)n.image='';head.value=n.title;commitNews(n)}).catch(function(e){msg.textContent=e instanceof TypeError?'সংযোগ হলো না। শিরোনাম নিজে লিখে বসান।':e.message}).then(function(){go.disabled=false});
  }});
  var apply=el('button',{type:'button','class':'btn small',text:'সব টেমপ্লেটে বসান',onclick:function(){
    var v=head.value.trim(),o=newsData()||{};if(!v){msg.textContent='শিরোনাম লিখুন বা লিংক দিন';return}
    o.title=v;commitNews(o);
  }});
  var clear=el('button',{type:'button','class':'btn small',text:'সরান',onclick:function(){newsSave(null);link.value=head.value='';route();msg.textContent='সরানো হয়েছে'}});
  function chk(box,text){var l=el('label');l.appendChild(box);l.appendChild(document.createTextNode(' '+text));return l}
  photo.checked=credit.checked=true;
  newsEl=el('div',{'class':'newsbox'});
  var row=el('div',{'class':'acts'}),row2=el('div',{'class':'acts'}),logoLab=el('label',{text:'লোগো: '}),upLab=el('label',{text:'আমার লোগো দিন: '});
  logoLab.appendChild(mode);upLab.appendChild(file);
  [logoLab,upLab,chk(photo,'খবরের ছবিও বসাও'),chk(credit,'সূত্রের নাম লেখো')].forEach(function(x){row.appendChild(x)});
  [apply,clear].forEach(function(x){row2.appendChild(x)});
  var top=el('div',{'class':'newsrow'});top.appendChild(link);top.appendChild(go);
  [el('b',{text:'📰 খবরের লিংক দিয়ে কার্ড বানান'}),top,head,row,row2,msg,el('small',{text:'অন্যের খবরের ছবি ব্যবহারের আগে অনুমতি আছে কি না দেখে নিন।'})].forEach(function(x){newsEl.appendChild(x)});
  var st=el('style',{text:'.newsbox{display:flex;flex-direction:column;gap:8px;border:2px solid #c1121f;border-radius:14px;padding:14px;margin:12px 0;box-sizing:border-box;width:100%}.newsbox .newsrow{display:flex;flex-wrap:wrap;gap:8px}.newsbox .newsrow input{flex:1 1 220px;min-width:0}.newsbox input[type=url],.newsbox textarea,.newsbox select{font:inherit;padding:8px;border:1px solid #bbb;border-radius:8px;max-width:100%;box-sizing:border-box}.newsbox textarea{width:100%}.newsbox input[type=file]{max-width:100%;width:100%}.newsbox .acts label{max-width:100%;min-width:0}.newsbox .acts{margin:0;align-items:center}.newsbox p{margin:0}'});
  document.head.appendChild(st);
  newsEl.sync=function(){var n=newsData();if(n){head.value=n.title||'';mode.value=n.mode||'mine';credit.checked=!!n.credit}};
  newsEl.sync();
  return newsEl;
}
var fontJobs={};
var FONT_W={'Tiro Bangla':'','Galada':'','Mina':':wght@400;700','Hind Siliguri':':wght@500;600;700'};
function fontCSS(name){ /* যে ফন্ট লাগবে শুধু সেটির CSS আনা হয় */
  if(FONTS.indexOf(name)<0||name==='Hind Siliguri')return Promise.resolve();
  return fontJobs[name]||(fontJobs[name]=new Promise(function(done){
    var l=el('link',{rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family='+name.replace(/ /g,'+')+(name in FONT_W?FONT_W[name]:':wght@500;700')+'&display=swap'});
    l.onload=function(){done()};l.onerror=function(){delete fontJobs[name];l.remove();done()};
    setTimeout(done,6000);document.head.appendChild(l);
  }));
}
function assets(t){
  var p=t.layers.filter(function(l){return l.type==='image'||l.type==='logo'}).map(function(l){return loadImg(l.src)});
  if(document.fonts){t.layers.forEach(function(l){if(l.type==='text')p.push(fontCSS(l.font).then(function(){return document.fonts.load(l.weight+' 40px "'+l.font+'"','অআকখ Ag')}).catch(function(){}))})}
  return Promise.all(p);
}

/* ---------- drawing ---------- */
function rrect(c,x,y,w,h,r){r=Math.max(0,Math.min(r||0,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fillStyle(c,l){
  if(!l.gradient)return l.fill||'#000';
  var a=(l.gradient.angle==null?90:l.gradient.angle)*Math.PI/180,cx=l.x+l.w/2,cy=l.y+l.h/2;
  var dx=Math.cos(a)*l.w/2,dy=Math.sin(a)*l.h/2,g=c.createLinearGradient(cx-dx,cy-dy,cx+dx,cy+dy);
  l.gradient.stops.forEach(function(s){g.addColorStop(s[0],s[1])});return g;
}
function wrap(c,text,w){
  var out=[];
  text.split('\n').forEach(function(p){
    var line='';
    p.split(' ').forEach(function(word){var t=line?line+' '+word:word;if(line&&c.measureText(t).width>w){out.push(line);line=word}else line=t});
    out.push(line);
  });
  return out;
}
function drawText(c,l,k){
  var size=l.size,lines,lh;
  for(;;){
    c.font=(l.italic?'italic ':'')+l.weight+' '+size+'px "'+l.font+'", sans-serif';
    lines=wrap(c,l.text,l.w);lh=size*(l.lineHeight||1.35);
    var wide=lines.some(function(s){return c.measureText(s).width>l.w});
    if(size<=14||((!l.h||lines.length*lh<=l.h)&&!wide))break;
    size-=2;
  }
  l._h=lines.length*lh;
  var al=l.align||'center';c.textAlign=al;c.textBaseline='middle';
  var x=al==='left'?l.x:al==='right'?l.x+l.w:l.x+l.w/2;
  var top=l.y+(l.h?Math.max(0,(l.h-l._h)/2):0);l._top=top;
  lines.forEach(function(s,i){
    var y=top+i*lh+lh/2;
    if(l.bg&&s){var tw=c.measureText(s).width,p=l.bg.pad||12,bx=al==='left'?x:al==='right'?x-tw:x-tw/2;c.save();c.fillStyle=l.bg.color;rrect(c,bx-p,y-lh/2,tw+p*2,lh,l.bg.radius||0);c.fill();c.restore()}
    c.save();
    if(l.shadow&&l.shadow.blur){c.shadowColor=l.shadow.color||'rgba(0,0,0,.6)';c.shadowBlur=l.shadow.blur*k;c.shadowOffsetX=(l.shadow.x||0)*k;c.shadowOffsetY=(l.shadow.y||0)*k}
    if(l.stroke&&l.stroke.width){c.lineJoin='round';c.lineWidth=l.stroke.width*2;c.strokeStyle=l.stroke.color||'#000';c.strokeText(s,x,y)}
    c.fillStyle=l.color;c.fillText(s,x,y);c.restore();
  });
}
function heart(c,l){
  function X(v){return l.x+v*l.w}function Y(v){return l.y+v*l.h}
  c.beginPath();c.moveTo(X(.5),Y(.22));
  c.bezierCurveTo(X(.62),Y(-.06),X(1),Y(-.02),X(1),Y(.33));c.bezierCurveTo(X(1),Y(.62),X(.68),Y(.8),X(.5),Y(1));
  c.bezierCurveTo(X(.32),Y(.8),X(0),Y(.62),X(0),Y(.33));c.bezierCurveTo(X(0),Y(-.02),X(.38),Y(-.06),X(.5),Y(.22));c.closePath();
}
function drawImageLayer(c,l){
  var im=getImg(l.src);
  c.save();
  if(l.circle){c.beginPath();c.ellipse(l.x+l.w/2,l.y+l.h/2,l.w/2,l.h/2,0,0,Math.PI*2);c.clip()}else if(l.shape==='heart'){heart(c,l);c.clip()}else{rrect(c,l.x,l.y,l.w,l.h,l.radius);c.clip()}
  if(im){
    var contain=l.fit==='contain'||l.type==='logo';
    var fit=(contain?Math.min:Math.max)(l.w/im.width,l.h/im.height);
    /* গোল ফ্রেমে পুরো ছবি দেখাতে কোনাগুলোও বৃত্তের ভেতরে রাখতে হয় */
    if(l.type==='image'&&l.fit==='contain'&&(l.circle||(l.radius&&l.radius>=Math.min(l.w,l.h)/2-2)))fit=Math.min(l.w,l.h)/Math.sqrt(im.width*im.width+im.height*im.height);
    var s=fit*(l.zoom||1),w=im.width*s,h=im.height*s;
    var x=l.x+(l.w-w)/2+(l.px||0)/100*Math.abs(w-l.w)/2,y=l.y+(l.h-h)/2+(l.py||0)/100*Math.abs(h-l.h)/2;
    if('filter' in c)c.filter='brightness('+(l.bright||100)+'%) contrast('+(l.contrast||100)+'%) grayscale('+(l.gray||0)+'%)';
    if(l.flip){c.translate(2*x+w,0);c.scale(-1,1)}
    c.drawImage(im,x,y,w,h);
  }else if(l.type==='logo'&&l.name){
    var fs=Math.min(l.h*.5,44);c.font='700 '+fs+'px "Hind Siliguri", sans-serif';var tw=c.measureText(l.name).width;
    if(tw>l.w-24){fs*=(l.w-24)/tw;c.font='700 '+fs+'px "Hind Siliguri", sans-serif';tw=c.measureText(l.name).width}
    c.fillStyle='rgba(255,255,255,.94)';rrect(c,l.x+(l.w-tw)/2-12,l.y+l.h/2-fs*.8,tw+24,fs*1.6,10);c.fill();
    c.fillStyle='#101828';c.textAlign='center';c.textBaseline='middle';c.fillText(l.name,l.x+l.w/2,l.y+l.h/2);
  }else if(!l.locked){
    c.fillStyle='#cfd5df';c.fillRect(l.x,l.y,l.w,l.h);c.fillStyle='#5b6475';c.textAlign='center';c.textBaseline='middle';
    c.font='600 '+Math.max(18,Math.min(l.w,l.h)/10)+'px "Hind Siliguri", sans-serif';c.fillText(l.type==='logo'?'লোগো':'ছবি দিন',l.x+l.w/2,l.y+l.h/2);
  }
  c.restore();
}
/* ---------- ফ্রি ট্রান্সফর্ম: চার কোনা আলাদা টানা ---------- */
var UV=[[0,0],[1,0],[1,1],[0,1]];
function corners(l,b){return UV.map(function(u,i){var q=l.quad?l.quad[i]:[0,0];return{x:b.x+(u[0]+q[0])*b.w,y:b.y+(u[1]+q[1])*b.h}})}
function convex(p){var sign=0;for(var i=0;i<4;i++){var a=p[i],b=p[(i+1)%4],c=p[(i+2)%4],z=(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);if(Math.abs(z)<1)return false;if(sign&&(z>0?1:-1)!==sign)return false;sign=z>0?1:-1}return true}
function inPoly(p,q){var c=false;for(var i=0,j=p.length-1;i<p.length;j=i++){if((p[i].y>q.y)!==(p[j].y>q.y)&&q.x<(p[j].x-p[i].x)*(q.y-p[i].y)/(p[j].y-p[i].y)+p[i].x)c=!c}return c}
function homography(p){ /* (u,v) ০..১ থেকে চার কোনার পার্সপেক্টিভ ম্যাপ */
  var a=p[0],b=p[1],c=p[2],d=p[3],dx1=b.x-c.x,dx2=d.x-c.x,dx3=a.x-b.x+c.x-d.x,dy1=b.y-c.y,dy2=d.y-c.y,dy3=a.y-b.y+c.y-d.y,den=dx1*dy2-dx2*dy1;
  var g=(dx3*dy2-dx2*dy3)/den,h=(dx1*dy3-dx3*dy1)/den;
  return function(u,v){var w=Math.max(.05,g*u+h*v+1);return{x:((b.x-a.x+g*b.x)*u+(d.x-a.x+h*d.x)*v+a.x)/w,y:((b.y-a.y+g*b.y)*u+(d.y-a.y+h*d.y)*v+a.y)/w}};
}
function paintLayer(c,l,k){
  if(l.type==='rect'){rrect(c,l.x,l.y,l.w,l.h,l.radius);if(l.border){c.lineWidth=l.border.width;c.strokeStyle=l.border.color;c.stroke()}else{c.fillStyle=fillStyle(c,l);c.fill()}}
  else if(l.type==='deco'){c.font=l.size*.85+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';c.fillText(l.t,l.x+l.w/2,l.y+l.h/2)}
  else if(l.type==='image')drawImageLayer(c,l);
  else if(l.type==='logo')drawLogo(c,l);
  else if(l.type==='text')drawText(c,l,k);
  else if(l.type==='vector')drawVector(c,l);
  else if(l.type==='path')drawPath(c,l);
}
var warpSrc=null,warpOut=null;
function drawWarped(c,t,l,k){
  if(!warpSrc){warpSrc=document.createElement('canvas');warpOut=document.createElement('canvas')}
  if(l.type==='text'&&!l._h)drawText(warpSrc.getContext('2d'),l,k);
  var b=box(l),pad=Math.ceil(Math.max(16,Math.min(b.w,b.h)*.2)),W=b.w+pad*2,H=b.h+pad*2;
  warpSrc.width=Math.ceil(W*k);warpSrc.height=Math.ceil(H*k);
  var s=warpSrc.getContext('2d');s.scale(k,k);s.translate(pad-b.x,pad-b.y);
  if(l.flipX||l.flipY){var cx=b.x+b.w/2,cy=b.y+b.h/2;s.translate(cx,cy);s.scale(l.flipX?-1:1,l.flipY?-1:1);s.translate(-cx,-cy)}
  paintLayer(s,l,k);
  warpOut.width=Math.ceil(t.width*k);warpOut.height=Math.ceil(t.height*k);
  var o=warpOut.getContext('2d'),map=homography(corners(l,b)),n=16,m=l.rot?mid(l):null;
  function P(x,y){ /* উৎসের বিন্দু কোথায় বসবে */
    var q=map((x-pad)/b.w,(y-pad)/b.h);
    if(m){var a=l.rot*Math.PI/180,dx=q.x-m.x,dy=q.y-m.y;q={x:m.x+dx*Math.cos(a)-dy*Math.sin(a),y:m.y+dx*Math.sin(a)+dy*Math.cos(a)}}
    return{x:q.x*k,y:q.y*k,u:x*k,v:y*k};
  }
  function tri(a,b_,d){
    var mx=(a.x+b_.x+d.x)/3,my=(a.y+b_.y+d.y)/3;
    function grow(p){var dx=p.x-mx,dy=p.y-my,r=Math.sqrt(dx*dx+dy*dy)||1;return[p.x+dx/r*1.6,p.y+dy/r*1.6]}
    var den=(b_.u-a.u)*(d.v-a.v)-(d.u-a.u)*(b_.v-a.v);if(!den)return;
    var A=((b_.x-a.x)*(d.v-a.v)-(d.x-a.x)*(b_.v-a.v))/den,C=((d.x-a.x)*(b_.u-a.u)-(b_.x-a.x)*(d.u-a.u))/den,
        B=((b_.y-a.y)*(d.v-a.v)-(d.y-a.y)*(b_.v-a.v))/den,D=((d.y-a.y)*(b_.u-a.u)-(b_.y-a.y)*(d.u-a.u))/den;
    o.save();o.beginPath();[a,b_,d].forEach(function(p,i){var g=grow(p);o[i?'lineTo':'moveTo'](g[0],g[1])});o.closePath();o.clip();
    o.transform(A,B,C,D,a.x-A*a.u-C*a.v,a.y-B*a.u-D*a.v);
    var x0=Math.max(0,Math.min(a.u,b_.u,d.u)-2),y0=Math.max(0,Math.min(a.v,b_.v,d.v)-2),
        sw=Math.min(warpSrc.width-x0,Math.max(a.u,b_.u,d.u)-x0+2),sh=Math.min(warpSrc.height-y0,Math.max(a.v,b_.v,d.v)-y0+2);
    if(sw>0&&sh>0)o.drawImage(warpSrc,x0,y0,sw,sh,x0,y0,sw,sh);o.restore();
  }
  for(var i=0;i<n;i++)for(var j=0;j<n;j++){
    var p00=P(W*i/n,H*j/n),p10=P(W*(i+1)/n,H*j/n),p11=P(W*(i+1)/n,H*(j+1)/n),p01=P(W*i/n,H*(j+1)/n);
    tri(p00,p10,p11);tri(p00,p11,p01);
  }
  c.drawImage(warpOut,0,0,t.width,t.height);
}
function render(c,t,k){
  k=k||1;
  c.clearRect(0,0,t.width,t.height);paintBg(c,t);
  t.layers.forEach(function(l){
    if(l.hidden)return;
    c.save();c.globalAlpha=l.opacity==null?1:l.opacity;
    if(l.quad)drawWarped(c,t,l,k);
    else{
      if(l.rot||l.flipX||l.flipY){var m=mid(l);c.translate(m.x,m.y);c.rotate((l.rot||0)*Math.PI/180);c.scale(l.flipX?-1:1,l.flipY?-1:1);c.translate(-m.x,-m.y)}
      paintLayer(c,l,k);
    }
    c.restore();
  });
}
/* ---------- শেপ ও সোশ্যাল আইকন ---------- */
// আইকনের পাথ: Simple Icons (simpleicons.org, CC0)। ব্র্যান্ডের ট্রেডমার্ক সংশ্লিষ্ট প্রতিষ্ঠানের।
var SOCIAL={"facebook": ["Facebook", "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"], "messenger": ["Messenger", "M.001 11.639C.001 4.949 5.241 0 12.001 0S24 4.95 24 11.639c0 6.689-5.24 11.638-12 11.638-1.21 0-2.38-.16-3.47-.46a.96.96 0 00-.64.05l-2.39 1.05a.96.96 0 01-1.35-.85l-.07-2.14a.97.97 0 00-.32-.68A11.39 11.389 0 01.002 11.64zm8.32-2.19l-3.52 5.6c-.35.53.32 1.139.82.75l3.79-2.87c.26-.2.6-.2.87 0l2.8 2.1c.84.63 2.04.4 2.6-.48l3.52-5.6c.35-.53-.32-1.13-.82-.75l-3.79 2.87c-.25.2-.6.2-.86 0l-2.8-2.1a1.8 1.8 0 00-2.61.48z"], "instagram": ["Instagram", "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"], "youtube": ["YouTube", "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"], "tiktok": ["TikTok", "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"], "x": ["X", "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"], "telegram": ["Telegram", "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"], "whatsapp": ["WhatsApp", "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"], "threads": ["Threads", "M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z"], "pinterest": ["Pinterest", "M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z"]},SOCIAL_COLOR={"facebook": "#1877f2", "messenger": "#0084ff", "instagram": "#e4405f", "youtube": "#ff0000", "tiktok": "#000000", "x": "#000000", "telegram": "#26a5e4", "whatsapp": "#25d366", "threads": "#000000", "pinterest": "#bd081c"};
var SHAPES=[['circle','বৃত্ত'],['square','বর্গ'],['round','গোল কোনা'],['triangle','ত্রিভুজ'],['diamond','ডায়মন্ড'],['hexagon','ষড়ভুজ'],['star','তারা'],['burst','অফার ব্যাজ'],['heart','হৃদয়'],['arrow','তীর'],['bubble','কথার বাক্স'],['ribbon','রিবন'],['line','দাগ'],['ring','রিং']];
function shapePath(k,x,y,w,h){
  var p=new Path2D(),cx=x+w/2,cy=y+h/2;
  function X(a){return x+a*w}function Y(b){return y+b*h}
  function poly(a){a.forEach(function(q,i){p[i?'lineTo':'moveTo'](X(q[0]),Y(q[1]))});p.closePath()}
  function star(n,inner){for(var i=0;i<n*2;i++){var a=-Math.PI/2+i*Math.PI/n,r=i%2?inner:1;p[i?'lineTo':'moveTo'](cx+Math.cos(a)*r*w/2,cy+Math.sin(a)*r*h/2)}p.closePath()}
  if(k==='circle')p.ellipse(cx,cy,w/2,h/2,0,0,Math.PI*2);
  else if(k==='ring'){p.ellipse(cx,cy,w/2,h/2,0,0,Math.PI*2);p.ellipse(cx,cy,w*.36,h*.36,0,0,Math.PI*2,true)}
  else if(k==='square')p.rect(x,y,w,h);
  else if(k==='round'){var r=Math.min(w,h)*.22;p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath()}
  else if(k==='triangle')poly([[.5,0],[1,1],[0,1]]);
  else if(k==='diamond')poly([[.5,0],[1,.5],[.5,1],[0,.5]]);
  else if(k==='hexagon')poly([[.25,0],[.75,0],[1,.5],[.75,1],[.25,1],[0,.5]]);
  else if(k==='star')star(5,.45);
  else if(k==='burst')star(16,.82);
  else if(k==='heart'){p.moveTo(X(.5),Y(.95));p.bezierCurveTo(X(-.25),Y(.5),X(.05),Y(-.15),X(.5),Y(.25));p.bezierCurveTo(X(.95),Y(-.15),X(1.25),Y(.5),X(.5),Y(.95));p.closePath()}
  else if(k==='arrow')poly([[0,.3],[.6,.3],[.6,0],[1,.5],[.6,1],[.6,.7],[0,.7]]);
  else if(k==='bubble')poly([[0,0],[1,0],[1,.75],[.4,.75],[.18,1],[.22,.75],[0,.75]]);
  else if(k==='ribbon')poly([[0,0],[1,0],[.88,.5],[1,1],[0,1],[.12,.5]]);
  else p.rect(x,y,w,h);
  return p;
}
var ICON_STYLES=[['plain','সাধারণ'],['circle','বৃত্তের ভেতর'],['round','গোল কোনা বক্স'],['square','বর্গ বক্স'],['hexagon','ষড়ভুজ'],['ring','বৃত্ত বর্ডার'],['gradient','দুই রঙের বৃত্ত']],iconStyle='plain';
var LOGO_STYLES=[['','সাধারণ'],['circle','সাদা বৃত্তে'],['round','সাদা গোল কোনা বক্সে'],['square','সাদা বক্সে'],['ring','রঙিন বৃত্ত বর্ডার'],['shadow','শুধু ছায়া']];
function shade(c){c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=14;c.shadowOffsetY=5}
function drawSocial(c,l){
  var st=l.style||'plain',x=l.x,y=l.y,w=l.w,h=l.h,fg=l.color;
  c.save();if(l.shadow)shade(c);
  if(st!=='plain'){
    var k=st==='ring'||st==='gradient'?'circle':st,p=shapePath(k,x,y,w,h);
    if(st==='ring'){c.lineWidth=w*.07;c.strokeStyle=l.color;c.stroke(shapePath('circle',x+w*.035,y+h*.035,w*.93,h*.93))}
    else{
      if(st==='gradient'){var g=c.createLinearGradient(x,y+h,x+w,y);g.addColorStop(0,l.color3||'#f59e0b');g.addColorStop(1,l.color);c.fillStyle=g}else c.fillStyle=l.color;
      c.fill(p);fg=l.color2||'#ffffff';c.shadowColor='transparent';
    }
    var z=st==='hexagon'?.52:.58;x+=w*(1-z)/2;y+=h*(1-z)/2;w*=z;h*=z;
  }
  c.fillStyle=fg;c.translate(x,y);c.scale(w/24,h/24);c.fill(new Path2D(SOCIAL[l.shape][1]));c.restore();
}
// কার্ডে বসানো নিজের লোগোর পেছনের স্টাইল
function drawLogo(c,l){
  var st=l.style;
  if(!st||!l.src)return drawImageLayer(c,l);
  c.save();
  if(st==='shadow'){shade(c);drawImageLayer(c,l);c.restore();return}
  var d=Math.max(l.w,l.h)*(st==='circle'||st==='ring'?1.3:1.12),w=st==='circle'||st==='ring'?d:l.w*1.12,h=st==='circle'||st==='ring'?d:l.h*1.16,x=l.x+l.w/2-w/2,y=l.y+l.h/2-h/2,p=shapePath(st==='ring'?'circle':st,x,y,w,h);
  shade(c);c.fillStyle='#ffffff';c.fill(p);c.shadowColor='transparent';
  if(st==='ring'){c.lineWidth=d*.05;c.strokeStyle=l.styleColor||'#e11d48';c.stroke(p)}
  c.restore();drawImageLayer(c,l);
}
function drawVector(c,l){
  c.fillStyle=l.color;c.strokeStyle=l.color;
  if(SOCIAL[l.shape])return drawSocial(c,l);
  var p=shapePath(l.shape,l.x,l.y,l.w,l.h);
  if(l.outline&&l.shape!=='line'){c.lineWidth=Math.max(2,Math.min(l.w,l.h)*.06);c.lineJoin='round';c.stroke(p)}
  else c.fill(p,'evenodd');
}
function addVector(kind){
  var s=Math.round(Math.min(tpl.width,tpl.height)*(SOCIAL[kind]?.12:.22)),h=kind==='line'?Math.max(6,Math.round(s*.08)):s,w=kind==='line'?s*2:s;
  addLayer({type:'vector',shape:kind,style:SOCIAL[kind]?iconStyle:'',color:SOCIAL_COLOR[kind]||'#e11d48',x:Math.round((tpl.width-w)/2),y:Math.round((tpl.height-h)/2),w:w,h:h});
}
function vectorName(k){return SOCIAL[k]?SOCIAL[k][0]:(SHAPES.filter(function(a){return a[0]===k})[0]||[k,k])[1]}
function vectorField(l){
  var max=Math.round(tpl.width);
  function size(v){var k=v/l.w,cx=l.x+l.w/2,cy=l.y+l.h/2;l.w=v;if(l.shape!=='line')l.h=Math.round(l.h*k);l.x=Math.round(cx-l.w/2);l.y=Math.round(cy-l.h/2)}
  var kids=[color('রং',l.color,function(v){l.color=v}),range('সাইজ',20,max,1,l.w,size)];
  if(SOCIAL[l.shape]){
    var st=l.style||'plain';
    kids.unshift(select('স্টাইল',ICON_STYLES,st,function(v){l.style=v;panel();draw();commit()}));
    if(st!=='plain'&&st!=='ring')kids.push(color('আইকনের রং',l.color2||'#ffffff',function(v){l.color2=v}));
    if(st==='gradient')kids.push(color('দ্বিতীয় রং',l.color3||'#f59e0b',function(v){l.color3=v}));
    kids.push(check('ছায়া',l.shadow,function(v){l.shadow=v}));
  }
  if(l.shape==='line')kids.push(range('মোটা',2,80,1,l.h,function(v){l.h=v}));
  else if(!SOCIAL[l.shape])kids.push(check('শুধু বর্ডার',l.outline,function(v){l.outline=v}));
  kids.push(range('ঘোরান',-180,180,1,l.rot||0,function(v){l.rot=v}),range('স্বচ্ছতা',.1,1,.05,l.opacity==null?1:l.opacity,function(v){l.opacity=v}),actions(l));
  return field(l,vectorName(l.shape),kids);
}
function vectorBox(){
  function group(title,keys,extra){return el('div',{'class':'field'},[el('h4',{text:title})].concat(extra||[],[el('div',{'class':'acts'},keys.map(function(k){
    var icon=el('canvas',{width:40,height:40,style:'width:22px;height:22px;vertical-align:-6px;margin-right:4px'}),c=icon.getContext('2d');
    drawVector(c,{shape:k,style:iconStyle,color:SOCIAL_COLOR[k]||'#334155',x:2,y:k==='line'?16:2,w:36,h:k==='line'?8:36});
    var b=el('button',{type:'button','class':'btn small',onclick:function(){addVector(k)}},[icon]);b.appendChild(document.createTextNode(vectorName(k)));return b;
  }))]))}
  return [group('+ শেপ যোগ করুন',SHAPES.map(function(a){return a[0]})),
    group('+ সোশ্যাল আইকন যোগ করুন',Object.keys(SOCIAL),[select('স্টাইল',ICON_STYLES,iconStyle,function(v){iconStyle=v;panel()})])];
}

function box(l){if(l.type!=='text')return{x:l.x,y:l.y,w:l.w,h:l.h};var th=l._h||l.size*1.35;return l.h?{x:l.x,y:l.y,w:l.w,h:Math.max(l.h,th)}:{x:l.x,y:l._top==null?l.y:l._top,w:l.w,h:th}}
function mid(l){return{x:l.x+l.w/2,y:l.y+(l.h||l._h||l.size*1.35)/2}}
function turn(p,l,dir){if(!l.rot)return p;var m=mid(l),a=dir*l.rot*Math.PI/180,x=p.x-m.x,y=p.y-m.y;return{x:m.x+x*Math.cos(a)-y*Math.sin(a),y:m.y+x*Math.sin(a)+y*Math.cos(a)}}
var coarse=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches); /* আঙুলে চালানো স্ক্রিন */
function handle(){return (coarse?18:14)*tpl.width/(cv.getBoundingClientRect().width||tpl.width)}
function overLimit(){return !!CFG.limit&&!plan.premium&&used().length>=CFG.limit}
function markedMax(){return CFG.freeMarked==null?10:Number(CFG.freeMarked)}
function freeText(){var u=used().length;return u<CFG.limit?'ফ্রি বাকি: '+bn(CFG.limit-u):'জলছাপসহ বাকি: '+bn(Math.max(0,CFG.limit+markedMax()-u))}
function marked(){return !!CFG.limit&&!plan.premium&&(overLimit()||isPrem(curItem))}
function watermark(c,w,h){
  var text=CFG.watermark||'নিউজ কার্ড প্রো • যোগাযোগ 01822922882',s=Math.round(Math.min(w,h)/28),x,y,row=0;
  c.save();c.globalAlpha=1;c.translate(w/2,h/2);c.rotate(-Math.PI/6);c.textAlign='center';c.textBaseline='middle';c.font='700 '+s+'px "Hind Siliguri", sans-serif';
  c.fillStyle='rgba(255,255,255,.45)';c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=Math.max(1,s/18);
  var R=Math.sqrt(w*w+h*h)/2,step=c.measureText(text).width+s*3;
  for(y=-R;y<=R;y+=s*5,row++)for(x=-R-(row%2)*step/2;x<=R+step/2;x+=step){c.strokeText(text,x,y);c.fillText(text,x,y)}
  c.restore();
}
function draw(){
  if(!tpl||!cv)return;
  if(cv.width!==Math.round(tpl.width)||cv.height!==Math.round(tpl.height)){cv.width=tpl.width;cv.height=tpl.height}
  render(ctx,tpl);if(marked())watermark(ctx,tpl.width,tpl.height);
  ctx.save();ctx.strokeStyle='#ff2d75';ctx.lineWidth=handle()/8;
  if(guides.x){ctx.beginPath();ctx.moveTo(tpl.width/2,0);ctx.lineTo(tpl.width/2,tpl.height);ctx.stroke()}
  if(guides.y){ctx.beginPath();ctx.moveTo(0,tpl.height/2);ctx.lineTo(tpl.width,tpl.height/2);ctx.stroke()}
  ctx.restore();
  var l=byId(sel),bar=$('xbar');if(bar)bar.hidden=!l;
  if(l)Array.prototype.forEach.call(document.querySelectorAll('.field[data-id="'+l.id+'"] .xsize input[data-k]'),function(i){var k=i.getAttribute('data-k'),v=l[k]==null?box(l)[k]:l[k];if(i!==document.activeElement)i.value=Math.round(v)});
  if(!l||l.hidden)return;
  var b=box(l),h=handle(),free=movable(l);
  ctx.save();if(l.rot){var m=mid(l);ctx.translate(m.x,m.y);ctx.rotate(l.rot*Math.PI/180);ctx.translate(-m.x,-m.y)}ctx.strokeStyle=free?'#0a84ff':'#f59e0b';ctx.lineWidth=h/6;ctx.setLineDash([h/2,h/3]);ctx.beginPath();corners(l,b).forEach(function(q,i){ctx[i?'lineTo':'moveTo'](q.x,q.y)});ctx.closePath();ctx.stroke();
  ctx.setLineDash([]);
  if(free){
    var k=knob(b,h,l);ctx.lineWidth=h/8;ctx.beginPath();ctx.moveTo(k.fx,k.fy);ctx.lineTo(k.x,k.y);ctx.stroke();
    ctx.fillStyle='#fff';ctx.lineWidth=h/5;ctx.beginPath();ctx.arc(k.x,k.y,h*.6,0,Math.PI*2);ctx.fill();ctx.stroke();
    handles(b,h,l).forEach(function(q){ctx.fillRect(q.x-h/2,q.y-h/2,h,h);ctx.strokeRect(q.x-h/2,q.y-h/2,h,h)});
  }
  ctx.restore();
}
/* ---------- হ্যান্ডেল ---------- */
function handles(b,h,l){
  var p=corners(l,b),out=[];
  [[-1,-1,0,0],[0,-1,0,1],[1,-1,1,1],[1,0,1,2],[1,1,2,2],[0,1,2,3],[-1,1,3,3],[-1,0,3,0]].forEach(function(d){
    if((!d[0]&&b.w<h*2.5)||(!d[1]&&b.h<h*2.5))return;
    out.push({hx:d[0],hy:d[1],ids:d[2]===d[3]?[d[2]]:[d[2],d[3]],x:(p[d[2]].x+p[d[3]].x)/2,y:(p[d[2]].y+p[d[3]].y)/2});
  });
  return out;
}
function knob(b,h,l){
  var p=corners(l,b),below=Math.min(p[0].y,p[1].y)<h*3,i=below?3:0,j=below?2:1,fx=(p[i].x+p[j].x)/2,fy=(p[i].y+p[j].y)/2,dir=below?1:-1;
  return{x:fx,y:fy+dir*h*2.4,fx:fx,fy:fy,dir:dir};
}
function grab(l,p){ /* কোন হ্যান্ডেল ধরা হলো */
  var b=box(l),h=handle(),q=turn(p,l,-1),k=knob(b,h,l);
  if(Math.hypot(q.x-k.x,q.y-k.y)<=h*(coarse?1.35:1.2))return{rotate:k.dir};
  var m=Math.min(b.w,b.h);if(Math.hypot(q.x-b.x-b.w/2,q.y-b.y-b.h/2)<Math.max(m/4,coarse?Math.min(h,m*.4):0))return null; /* মাঝখান ধরলে সরবে */
  var best=null,bd=h*(coarse?1.35:1.1);
  handles(b,h,l).forEach(function(n){var d=Math.hypot(q.x-n.x,q.y-n.y);if(d<=bd){bd=d;best=n}});
  return best;
}
function byId(id){return tpl&&tpl.layers.filter(function(l){return l.id===id})[0]}
function movable(l){return !l.locked&&(l.free||(l.type!=='rect'&&l.type!=='deco'))}

/* ---------- pointer ---------- */
function pos(e){var r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*tpl.width/r.width,y:(e.clientY-r.top)*tpl.height/r.height}}
function pick(p){ /* Ctrl+ক্লিক: লক করা লেয়ারও ধরা যায় */
  for(var i=tpl.layers.length-1;i>=0;i--){
    var l=tpl.layers[i];if(l.hidden)continue;
    var b=box(l),q=turn(p,l,-1);if(!inPoly(corners(l,b),q))continue;
    if(l.type==='rect'&&l.border){var t=l.border.width/2+handle();if(q.x>b.x+t&&q.x<b.x+b.w-t&&q.y>b.y+t&&q.y<b.y+b.h-t)continue}
    return l;
  }
  return null;
}
function down(e){
  var p=pos(e),h=handle(),cur=byId(sel);
  if(tpl.custom&&stool==='draw'&&penMode==='pen'){penDot(p);return}
  if(tpl.custom&&stool==='draw'){
    var nl={id:'add'+Date.now(),added:true,type:'path',color:pen.color,width:pen.width};fitPath(nl,[[p.x,p.y]]);tpl.layers.push(nl);sel=null;
    drag={mode:'draw',l:nl,raw:[[p.x,p.y]]};cv.setPointerCapture(e.pointerId);draw();return;
  }
  if(cur&&movable(cur)&&!cur.hidden){
    var g=grab(cur,p);
    if(g){
      var b=box(cur),c=mid(cur);
      drag=g.rotate?{mode:'rotate',l:cur,c:c,dir:g.rotate}:{mode:'size',l:cur,p:p,hx:g.hx,hy:g.hy,ids:g.ids,quad:cur.quad?copy(cur.quad):null,b:b,c:c,x:cur.x,y:cur.y,w:b.w,h:b.h,size:cur.size,lh:cur.h};
      cv.setPointerCapture(e.pointerId);return;
    }
  }
  var hit=null;
  for(var i=tpl.layers.length-1;i>=0;i--){var l=tpl.layers[i];if(!movable(l)||l.hidden)continue;if(inPoly(corners(l,box(l)),turn(p,l,-1))){hit=l;break}}
  if(e.ctrlKey||e.metaKey){var any=pick(p);if(any){if(!movable(any)){unlock(any);redraw()}hit=any}}
  sel=hit?hit.id:null;
  if(hit){drag={mode:'move',l:hit,p:p,x:hit.x,y:hit.y};cv.setPointerCapture(e.pointerId);if(tpl.custom){if(stool!=='layers')stool=toolOf(hit);panel()}else{var t=hit.type==='text'?'text':'image';mark();if(t!==tab){tab=t;panel()}}}
  mark();draw();
}
function move(e){
  if(!drag)return;
  var p=pos(e);
  if(drag.mode==='draw'){drag.raw.push([p.x,p.y]);fitPath(drag.l,drag.raw);draw();return}
  var dx=p.x-drag.p.x,dy=p.y-drag.p.y,l=drag.l;
  if(drag.mode==='move'){
    l.x=Math.round(drag.x+dx);l.y=Math.round(drag.y+dy);
    var b=box(l),off=b.y-l.y,s=handle()/2;
    guides.x=Math.abs(l.x+b.w/2-tpl.width/2)<s;guides.y=Math.abs(l.y+off+b.h/2-tpl.height/2)<s;
    if(guides.x)l.x=Math.round(tpl.width/2-b.w/2);
    if(guides.y)l.y=Math.round(tpl.height/2-b.h/2-off);
  }
  else if(drag.mode==='rotate'){
    var ang=Math.atan2(p.y-drag.c.y,p.x-drag.c.x)*180/Math.PI+(drag.dir<0?90:-90);
    ang=((Math.round(ang)+540)%360)-180;
    var near=Math.round(ang/45)*45;if(Math.abs(ang-near)<=4)ang=near;
    l.rot=ang;
  }
  else{
    var d=drag;l.x=d.x;l.y=d.y;l.w=l.type==='text'?d.w:d.w;if(l.type==='text'){l.size=d.size;if(d.lh)l.h=d.lh;else delete l.h}else{l.h=d.h;if(l.type==='deco')l.size=d.size}
    if(d.quad)l.quad=copy(d.quad);else delete l.quad;
    if(e.ctrlKey||e.metaKey||freeMode)distort(l,dx,dy,e.shiftKey);else stretch(l,dx,dy,e.shiftKey,e.altKey);
  }
  draw();
}
/* ---------- দুই আঙুলে ছোট-বড় ও ঘোরানো ---------- */
var pts={},pinch=null,waitLift=false,lastSel=null;
function hitAt(p){for(var i=tpl.layers.length-1;i>=0;i--){var l=tpl.layers[i];if(movable(l)&&!l.hidden&&inPoly(corners(l,box(l)),turn(p,l,-1)))return l}return null}
function ptDown(e){
  if(e.isPrimary){pts={};pinch=null;waitLift=false}
  if(!tpl)return;
  pts[e.pointerId]=pos(e);try{cv.setPointerCapture(e.pointerId)}catch(x){}
  var n=Object.keys(pts).length;
  if(n===1){lastSel=sel;down(e)}
  else if(n===2&&!pinch&&!waitLift)startPinch();
}
function startPinch(){
  if(tpl.custom&&stool==='draw'&&penMode==='pen')return;
  var ids=Object.keys(pts),a=pts[ids[0]],b=pts[ids[1]],m={x:(a.x+b.x)/2,y:(a.y+b.y)/2},l=null;
  if(drag&&drag.mode==='draw'){tpl.layers.splice(tpl.layers.indexOf(drag.l),1);drag=null} /* আঁকার দাগ বাতিল */
  l=(drag&&drag.l)||hitAt(m)||hitAt(a)||hitAt(b)||byId(lastSel);
  drag=null;guides={};
  if(!l||!movable(l)||l.hidden){waitLift=true;draw();return}
  sel=l.id;var bx=box(l);
  pinch={l:l,ids:ids,m:m,d:Math.hypot(b.x-a.x,b.y-a.y)||1,a:Math.atan2(b.y-a.y,b.x-a.x),b:bx,x:l.x,y:l.y,w:l.w,h:l.h,size:l.size,rot:l.rot||0};
  draw();
}
function movePinch(){
  var p=pinch,a=pts[p.ids[0]],b=pts[p.ids[1]],l=p.l;
  if(!a||!b)return;
  var text=l.type==='text',min=text?14/p.size:Math.max(.05,20/Math.max(p.b.w,p.b.h));
  var k=Math.max(min,Math.min(Math.max(min,6),Math.hypot(b.x-a.x,b.y-a.y)/p.d));
  var t=(Math.atan2(b.y-a.y,b.x-a.x)-p.a)*180/Math.PI;t=((t+540)%360)-180;
  var ang=p.rot;
  if(Math.abs(t)>=6){ /* অল্প কাঁপুনিতে ঘুরবে না */
    ang=((Math.round(p.rot+t)+540)%360)-180;var near=Math.round(ang/45)*45;if(Math.abs(ang-near)<=4)ang=near;
  }
  if(ang||l.rot)l.rot=ang;
  var cx=p.b.x+p.b.w/2+(a.x+b.x)/2-p.m.x,cy=p.b.y+p.b.h/2+(a.y+b.y)/2-p.m.y;
  l.w=Math.round(p.b.w*k);
  if(text){l.size=Math.round(p.size*k);if(p.h)l.h=Math.round(p.h*k)}
  else{l.h=Math.round(p.h*k);if(l.type==='deco')l.size=Math.round(p.size*k)}
  l.x=Math.round(cx-p.b.w*k/2);l.y=Math.round(cy-p.b.h*k/2+(p.y-p.b.y)*k);
  draw();
}
function ptMove(e){
  if(pts[e.pointerId])pts[e.pointerId]=pos(e);
  if(pinch){movePinch();return}
  if(!waitLift)move(e);
}
function ptUp(e){
  var mine=!!pts[e.pointerId];delete pts[e.pointerId];
  if(pinch){
    if(!mine||pinch.ids.indexOf(String(e.pointerId))<0)return;
    var l=pinch.l;pinch=null;waitLift=Object.keys(pts).length>0;
    if(tpl.custom){if(stool!=='layers')stool=toolOf(l)}else tab=l.type==='text'?'text':'image';
    panel();draw();commit();return;
  }
  if(waitLift){if(!Object.keys(pts).length)waitLift=false;return}
  if(!drag)return;drag=null;guides={};draw();commit();
}
function distort(l,dx,dy,straight){
  var d=drag,a=(l.rot||0)*Math.PI/180,lx=dx*Math.cos(a)+dy*Math.sin(a),ly=-dx*Math.sin(a)+dy*Math.cos(a);
  if(straight){if(Math.abs(lx)>Math.abs(ly))ly=0;else lx=0}
  var q=d.quad?copy(d.quad):[[0,0],[0,0],[0,0],[0,0]];
  d.ids.forEach(function(i){q[i][0]+=lx/d.b.w;q[i][1]+=ly/d.b.h});
  var old=l.quad;l.quad=q;
  if(!convex(corners(l,d.b))){if(old)l.quad=old;else delete l.quad} /* ভাঁজ হয়ে যাওয়া আটকানো */
}
function stretch(l,dx,dy,shift_,alt){
  var d=drag,a=(l.rot||0)*Math.PI/180,co=Math.cos(a),si=Math.sin(a);
  var lx=dx*co+dy*si,ly=-dx*si+dy*co,corner=d.hx&&d.hy;
  var g=alt?2:1;lx*=g;ly*=g;
  var w=d.hx?Math.max(20,d.w+d.hx*lx):d.w,h=d.hy?Math.max(l.type==='vector'&&l.shape==='line'?4:20,d.h+d.hy*ly):d.h;
  var text=l.type==='text';
  if(corner&&(keepRatio!==!!shift_||text||l.type==='deco')){
    var k=Math.max(.05,((d.w+d.hx*lx)*d.w+(d.h+d.hy*ly)*d.h)/(d.w*d.w+d.h*d.h));
    if(text)k=Math.max(k,14/d.size);
    w=d.w*k;h=d.h*k;
    if(text){l.size=Math.round(d.size*k);if(d.lh)l.h=Math.round(d.lh*k)}
    if(l.type==='deco')l.size=Math.round(d.size*k);
  }else if(text){if(d.hy)l.h=Math.round(h)}
  else if(l.type==='deco'){l.size=Math.round(d.size*Math.min(w/d.w,h/d.h))}
  /* উল্টো পাশ স্থির থাকবে, ঘোরানো অবস্থাতেও */
  var sx=alt?0:d.hx*(w-d.w)/2,sy=alt?0:d.hy*(h-d.h)/2,cx=d.c.x+sx*co-sy*si,cy=d.c.y+sx*si+sy*co;
  l.w=Math.round(w);
  if(text){var nh=l.h||h;l.x=Math.round(cx-w/2);l.y=Math.round(cy-nh/2)}
  else{l.h=Math.round(h);l.x=Math.round(cx-w/2);l.y=Math.round(cy-h/2)}
}
function mark(){var changed=sel!==marked_;marked_=sel;Array.prototype.forEach.call(document.querySelectorAll('.field'),function(f){var on=f.getAttribute('data-id')===sel;f.classList.toggle('sel',on);if(on&&changed)setSection(f,true)})}
/* ---------- ডানের প্যানেল: প্রতিটি অংশ খোলা-বন্ধ ---------- */
var marked_=null,openSec=(function(){try{return JSON.parse(localStorage.getItem('nc_open'))||{}}catch(e){return {}}})(),openById={},sideWord='';
function secHead(box){var h=box.firstElementChild;return h&&(h.tagName==='H4'||(h.tagName==='B'&&box.classList.contains('newsbox')))?h:null}
function setSection(box,open,save){
  var h=secHead(box);if(!h)return;
  box.classList.toggle('col',!open);h.setAttribute('aria-expanded',String(open));
  var id=box.getAttribute('data-id');
  if(id)openById[id]=open;
  else if(save){openSec[h.textContent]=open;store('nc_open',JSON.stringify(openSec))}
}
function collapsible(){
  var panelEl=$('fields')&&$('fields').parentNode;if(!panelEl)return;
  Array.prototype.forEach.call(panelEl.querySelectorAll('.field,.newsbox'),function(box){
    var h=secHead(box);if(!h||box.closest('.pack'))return;
    var id=box.getAttribute('data-id'),fresh=!h.classList.contains('sec-h');
    if(sideWord&&!id&&h.textContent.charAt(0)==='+'&&h.textContent.indexOf(sideWord)>-1){openSec[h.textContent]=true;fresh=true}
    if(!fresh)return;
    if(!h.classList.contains('sec-h')){
      h.classList.add('sec-h');h.tabIndex=0;h.setAttribute('role','button');
      h.onpointerdown=function(e){e.stopPropagation()};
      h.onclick=function(){setSection(box,box.classList.contains('col'),true)};
      h.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();h.onclick()}};
    }
    setSection(box,id?(id in openById?openById[id]:id===sel):(h.textContent in openSec?openSec[h.textContent]:document.body.classList.contains("studio"))); /* ডিজাইন স্টুডিওতে বাছাই করা টুলের অংশ খোলা থাকে */
  });
}
function allSections(open){
  Array.prototype.forEach.call($('fields').parentNode.querySelectorAll('.field,.newsbox,details.pack'),function(b){if(b.tagName==='DETAILS')b.open=open;else if(!b.closest('.pack'))setSection(b,open,true)});
}
/* মোবাইলে ডানের টুল: বামের মতো ভাসমান সারি, ডিজাইনের পাশে */
function floatPanel(){
  var ed=$('editor'),f=$('fields');if(!ed||!f||$('rtools'))return;
  var panelEl=f.parentNode,bar=el('nav',{id:'rtools','aria-label':'ডানের টুল'}),cur=null,btns={};
  function head(x){var h=secHead(x);return h?h.textContent:''}
  function has(word){return function(x){return head(x).indexOf(word)>-1}}
  function every(x){return !x.classList.contains('pack')&&!x.classList.contains('toolbar')}
  /* [চাবি, আইকন, নাম, সাধারণ টেমপ্লেটের ট্যাব, কোন অংশ, ডিজাইন স্টুডিওর টুল] */
  var ITEMS=[
    ['news','📰','খবর','text',function(){return false},0],
    ['text','✏️','লেখা','text',every,0],
    ['image','🖼️','ছবি','image',function(x){return !!x.getAttribute('data-id')||has('বাড়তি ছবি')(x)},1],
    ['shape','🔷','শেপ','image',has('শেপ যোগ'),2],
    ['icon','📱','আইকন','image',has('সোশ্যাল আইকন'),3],
    ['sticker','⭐','স্টিকার','image',has('স্টিকার, আইকন'),4],
    ['qr','🔳','QR','image',has('QR'),4],
    ['bg','🎨','রং','color',every,6],
    ['layers','📚','লেয়ার','text',function(x){return x.classList.contains('pack')},7],
    ['logo','🔰','লোগো','image',has('লোগো'),1],
    ['draw','🖌️','আঁকা','text',every,5]
  ];
  var ORDER=['image','text','logo','news','shape','icon','sticker','qr','draw','bg','layers'];
  ITEMS.sort(function(a,b){return ORDER.indexOf(a[0])-ORDER.indexOf(b[0])});
  function studio(){return document.body.classList.contains('studio')}
  function apply(){
    panelEl.classList.toggle('solo',!!cur);
    var news=panelEl.querySelector(':scope>.newsbox');
    if(news){news.classList.toggle('pick',!!cur&&cur[0]==='news');if(cur&&cur[0]==='news'&&news.classList.contains('col'))setSection(news,true)}
    if(!cur)return;
    var opened=false;
    Array.prototype.forEach.call(f.children,function(x){
      var on=studio()?(every(x)&&(cur[0]!=='news'||!!x.querySelector('input[type=url]'))&&(cur[0]!=='qr'||has('QR')(x))&&(cur[0]!=='sticker'||!has('QR')(x))):cur[4](x);
      if(sel&&x.getAttribute('data-id')===sel&&cur[0]!=='news')on=true;
      x.classList.toggle('pick',!!on);
      if(!on)return;
      if(x.tagName==='DETAILS')x.open=true;
      else if(secHead(x)&&!x.getAttribute('data-id')&&x.classList.contains('col'))setSection(x,true);
      else if(x.getAttribute('data-id')&&!opened){if(x.classList.contains('col')&&!(x.getAttribute('data-id') in openById))setSection(x,true);opened=true}
    });
  }
  function fit(){ /* প্যানেল ডিজাইনের ঠিক নিচে থাকবে */
    var st=ed.querySelector('.stage');if(!st||window.innerWidth>800)return;
    var h=window.innerHeight;var t=Math.round(Math.max(h*.34,Math.min(h*.62,st.getBoundingClientRect().bottom+4)));panelEl.style.top=t+'px';panelEl.style.maxHeight=(h-t-(document.body.classList.contains('app-typing')?6:bar.offsetHeight+6))+'px'; /* ভেতরে যতটুকু আছে ততটুকুই লম্বা */
  }
  function show(open){
    ed.classList.toggle('panel-open',open);
    if(!open){cur=null;apply()}
    for(var k in btns)btns[k].classList.toggle('on',!!cur&&cur[0]===k);
    var st=ed.querySelector('.stage'),top=ed.querySelector('.bar');
    if(open&&st&&window.innerWidth<=800&&!document.body.classList.contains('app-full'))window.scrollBy(0,st.getBoundingClientRect().top-((top&&top.offsetHeight)||0)-4);
    if(open){panelEl.scrollTop=0;fit();setTimeout(fit,80)}
    draw(); /* ক্যানভাসের মাপ বদলালে হ্যান্ডেলও মিলবে */
  }
  function choose(item){
    if(cur===item&&ed.classList.contains('panel-open')){show(false);return}
    cur=null;apply();
    if(studio()){var t=f.querySelectorAll('.toolbar .tool')[item[5]];if(t)t.click()}
    else{var tb=$('t-'+item[3]);if(tb)tb.click()}
    cur=item;apply();show(true);
  }
  function act(id,icon,name,fn){bar.appendChild(el('button',{type:'button',id:id,'class':'rt-act',onclick:fn},[el('i',{text:icon}),el('span',{text:name})]))}
  act('rt-undo','↩️','আগের',function(){step(-1)});
  act('rt-redo','↪️','পরের',function(){step(1)});
  ITEMS.forEach(function(item){
    var x=el('button',{type:'button',onclick:function(){choose(item)}},[el('i',{text:item[1]}),el('span',{text:item[2]})]);
    if(item[0]==='logo')x.className='no-studio';
    if(item[0]==='draw')x.className='only-studio';
    btns[item[0]]=x;bar.appendChild(x);
  });
  act('rt-save','💾','সেভ',function(){saveDesign()});
  act('rt-share','📤','শেয়ার',function(){share()});
  act('rt-full','⛶','ফুল স্ক্রিন',function(){
    var on=document.body.classList.toggle('app-full'),p;
    try{
      if(on&&document.documentElement.requestFullscreen)p=document.documentElement.requestFullscreen();
      else if(!on&&document.fullscreenElement)p=document.exitFullscreen();
      if(p&&p.catch)p.catch(function(){});
    }catch(e){}
    setTimeout(function(){fit();draw()},300);
  });
  ed.appendChild(bar);buttons();
  var shut=el('button',{type:'button','class':'btn small rt-close',text:'✕ বন্ধ',onclick:function(){show(false)}});
  panelEl.insertBefore(shut,panelEl.firstChild);
  new MutationObserver(apply).observe(f,{childList:true});
  document.addEventListener('click',function(e){ /* বামের যোগ/সম্পাদনা বোতাম চাপলে প্যানেল খুলবে */
    var x=e.target.closest&&e.target.closest('.side button:not(.side-toggle)');if(!x||!/ছবি|লোগো|লেখা|শেপ|রং/.test(x.textContent))return;
    cur=null;apply();show(true);
    setTimeout(function(){var o=f.querySelector('.field:not(.col)');if(o&&window.innerWidth<=800)panelEl.scrollTop+=o.getBoundingClientRect().top-panelEl.getBoundingClientRect().top-48},60);
  });
  window.addEventListener('hashchange',function(){show(false)});
  document.head.appendChild(el('style',{text:'#rtools,.rt-close{display:none}@media(max-width:800px){'+
    'html body #editor .side{display:none!important}'+ /* থিমের বাম পাশের টুল */
    '#rtools{display:flex;gap:4px;position:fixed;left:0;right:0;bottom:0;z-index:19;overflow-x:auto;overscroll-behavior:contain;scrollbar-width:none;padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px));background:#fff;border-top:1px solid #e2e8f0;box-shadow:0 -4px 16px rgba(15,23,42,.1)}#rtools::-webkit-scrollbar{display:none}'+
    '#rtools button{font:inherit;font-size:11px;font-weight:600;line-height:1.3;flex:none;min-width:58px;min-height:54px;padding:3px 6px;border:0;border-radius:12px;background:#f8fafc;color:#334155;cursor:pointer;white-space:nowrap;touch-action:manipulation}#rtools i{display:block;font-style:normal;font-size:20px}#rtools button.on{background:#ffe4e9;color:#e11d48}#rtools button:disabled{opacity:.35}'+
    'body:not(.studio) #rtools .only-studio,body.studio #rtools .no-studio{display:none}'+
    'html body #editor,html body #editor.side-off{padding-left:0!important;padding-right:0!important;padding-bottom:84px}html body #editor.panel-open{padding-bottom:60vh}#editor .stage .hint{display:none}'+
    'html body #editor #cv{max-height:56vh!important;max-width:100%}html body #editor.panel-open #cv{max-height:38vh!important}'+
    '#editor .panel{position:fixed;left:6px;right:6px;top:55%;max-height:40vh;z-index:17;overflow-y:auto;overscroll-behavior:contain;padding:0 8px 8px;box-shadow:0 10px 30px rgba(15,23,42,.35);display:none}'+
    '#editor.panel-open .panel{display:block}body.app-typing #editor .panel{top:38%!important}body.app-typing #rtools{display:none}'+
    '#editor .panel .rt-close{display:block;position:sticky;top:6px;z-index:2;margin:0 0 6px auto}'+
    '#editor .panel.solo>#secall,#editor .panel.solo>.newsbox:not(.pick),#editor .panel.solo #fields>:not(.pick){display:none!important}'+
    '#editor .panel .toolbar{grid-template-columns:repeat(4,1fr)}#editor .panel .tool span{font-size:10px}#editor .panel .xsize>div:not(.row){grid-template-columns:repeat(2,1fr)}#editor .panel .row{flex-wrap:wrap}}'}));
}
function sectionSetup(){
  var f=$('fields');if(!f||$('secall'))return;
  var bar=el('div',{id:'secall','class':'acts'},[btn('▾ সব খুলুন',function(){allSections(true)}),btn('▸ সব বন্ধ',function(){allSections(false)})]);
  f.parentNode.insertBefore(bar,f);
  new MutationObserver(collapsible).observe(f.parentNode,{childList:true,subtree:true});
  document.addEventListener('click',function(e){ /* বামের টুল চাপলে মিল থাকা অংশটি খুলে যাবে */
    var x=e.target.closest&&e.target.closest('.side button');if(!x)return;
    sideWord=x.textContent.indexOf('শেপ')>-1&&x.textContent.indexOf('ছবি')<0?'শেপ':x.textContent.indexOf('ছবি')>-1?'ছবি':'';
    setTimeout(function(){sideWord=''},400);
  },true);
  document.head.appendChild(el('style',{text:'#secall{margin:0 0 10px;justify-content:flex-end}.sec-h{cursor:pointer;user-select:none;display:flex!important;justify-content:space-between;align-items:center;gap:8px;min-height:32px}.sec-h:after{content:"▾";flex:none;font-size:16px;color:#64748b}.col>.sec-h{margin:0!important}.col>.sec-h:after{content:"▸"}.field.col>:not(.sec-h),.newsbox.col>:not(.sec-h){display:none!important}.field.col{padding-top:6px;padding-bottom:6px}.newsbox.col{padding-top:8px;padding-bottom:8px}'}));
  collapsible();
}

/* ---------- panel ---------- */
function row(label,ctl){return el('div',{'class':'row'},[el('label',{text:label}),ctl])}
function range(label,min,max,step_,val,fn){return row(label,el('input',{type:'range',min:min,max:max,step:step_,value:val,oninput:function(){fn(Number(this.value));draw()},onchange:commit}))}
function color(label,val,fn){return row(label,el('input',{type:'color',value:/^#[0-9a-f]{6}$/i.test(val)?val:'#000000',oninput:function(){fn(this.value);draw()},onchange:commit}))}
function check(label,val,fn){var i=el('input',{type:'checkbox',onchange:function(){fn(this.checked);draw();commit()}});i.checked=!!val;return row(label,i)}
function btn(text,fn){return el('button',{type:'button','class':'btn small',text:text,onclick:fn})}
function select(label,opts,val,fn){var s=el('select',{onchange:function(){fn(this.value)}},opts.map(function(o){return el('option',{value:o[0],text:o[1]})}));s.value=val;return row(label,s)}
function field(l,title,kids){return el('div',{'class':'field','data-id':l.id,onpointerdown:function(){sel=l.id;mark();draw()}},[el('h4',{text:title})].concat(kids))}
function shift(l,d){var a=tpl.layers,i=a.indexOf(l),j=i+d;if(j<0||j>=a.length)return;a.splice(i,1);a.splice(j,0,l);panel();draw();commit()}
var keepRatio=true,stepPx=10,freeMode=false,before=null;
function transform(){ /* Photoshop-এর Ctrl+T */
  var l=byId(sel);
  if(!l){var a=tpl.layers.filter(function(x){return movable(x)&&!x.hidden});l=a[a.length-1];if(!l)return;sel=l.id}
  if(!movable(l))unlock(l);
  before={tpl:tpl,id:l.id,data:copy(l)};redraw();note('ট্রান্সফর্ম চালু: Ctrl ধরে কোনা টানুন। Enter = ঠিক আছে, Esc = বাতিল।');
}
function endTransform(keep){
  if(!before)return;var b=before;before=null;note('');
  if(b.tpl!==tpl)return;
  if(!keep){var i=tpl.layers.indexOf(byId(b.id));if(i>=0)tpl.layers[i]=b.data}
  sel=null;redraw();
}
function redraw(){panel();draw();commit()}
function toEnd(l,front){var a=tpl.layers;a.splice(a.indexOf(l),1);a[front?'push':'unshift'](l);redraw()}
function unlock(l){l.locked=false;l.free=true}
function nudge(l,dx,dy){l.x+=dx*stepPx;l.y+=dy*stepPx;draw();commit()}
function centre(l){var b=box(l);l.x=Math.round((tpl.width-b.w)/2);l.y=Math.round((tpl.height-b.h)/2+(l.y-b.y));draw();commit()}
function sizeInputs(l){
  var items=[['x','X'],['y','Y'],['w','চওড়া'],['h','উচ্চতা']].map(function(k){
    var v=l[k[0]];if(v==null)v=box(l)[k[0]];
    var i=el('input',{type:'number',value:Math.round(v),onchange:function(){var n=Number(this.value);if(this.value===''||!isFinite(n))return;if(k[0]==='w'||k[0]==='h')n=Math.max(4,n);l[k[0]]=n;draw();commit()}});
    i.setAttribute('data-k',k[0]);var lab=el('label',{text:k[1]});lab.appendChild(i);return lab;
  });
  return el('details',{'class':'xsize'},[el('summary',{text:'📐 নির্দিষ্ট অবস্থান ও মাপ (px)'}),el('div',{},items),check('কোনা টানলে অনুপাত ঠিক থাকবে',keepRatio,function(v){keepRatio=v})]);
}
function shapeField(l){
  var kids=[];
  if(l.type==='rect'){
    if(l.border)kids.push(color('রং',l.border.color,function(v){l.border.color=v}),range('বর্ডার মোটা',1,80,1,l.border.width,function(v){l.border.width=v}));
    else if(l.gradient)l.gradient.stops.forEach(function(q,i){kids.push(alphaColor('রং '+(i+1),q[1],function(v){q[1]=v}))});
    else kids.push(alphaColor('রং',l.fill,function(v){l.fill=v}));
    kids.push(range('কোনা গোল',0,200,1,l.radius||0,function(v){l.radius=v}));
  }
  kids.push(range('ঘোরান',-180,180,1,l.rot||0,function(v){l.rot=v}),range('স্বচ্ছতা',.1,1,.05,l.opacity==null?1:l.opacity,function(v){l.opacity=v}),actions(l));
  return field(l,layerName(l),kids);
}
function anyField(l){return l.type==='text'?textField(l):l.type==='vector'?vectorField(l):l.type==='path'?pathField(l):l.type==='rect'||l.type==='deco'?shapeField(l):imageField(l)}
/* ক্যানভাসের নিচের দ্রুত টুল */
function quickBar(){
  var stage=cv.parentNode;if($('xbar')||!stage)return;
  function b(text,title,fn){var x=el('button',{type:'button',text:text,title:title,onclick:function(){var l=byId(sel);if(l)fn(l,x)}});x.setAttribute('aria-label',title);return x}
  function move_(text,title,dx,dy){return b(text,title,function(l){if(movable(l))nudge(l,dx,dy)})}
  var bar=el('div',{id:'xbar'},[
    el('button',{type:'button',text:'⛶ ট্রান্সফর্ম (T)',onclick:function(){transform()}}),
    el('button',{type:'button',id:'xfree',text:'◇ মুক্ত টান (Ctrl)',onclick:function(){freeMode=!freeMode;this.classList.toggle('on',freeMode)}}),
    b('▭ আকৃতি ঠিক','বাঁকানো আকৃতি আগের মতো করুন',function(l){delete l.quad;redraw()}),
    move_('◀','বামে সরান',-1,0),move_('▲','উপরে সরান',0,-1),move_('▼','নিচে সরান',0,1),move_('▶','ডানে সরান',1,0),
    b('10px','এক ধাপে কত সরবে',function(l,x){stepPx=stepPx===10?50:stepPx===50?1:10;x.textContent=stepPx+'px'}),
    b('⤒ সবার সামনে','সবার সামনে',function(l){toEnd(l,true)}),b('↑ সামনে','এক ধাপ সামনে',function(l){shift(l,1)}),
    b('↓ পেছনে','এক ধাপ পেছনে',function(l){shift(l,-1)}),b('⤓ সবার পেছনে','সবার পেছনে',function(l){toEnd(l,false)}),
    b('⊕ মাঝে','ক্যানভাসের মাঝে',function(l){if(movable(l))centre(l)}),
    b('⧉ কপি','কপি করুন',function(l){copyLayer(l)}),
    b('↻ ৯০°','৯০ ডিগ্রি ঘোরান',function(l){l.rot=(((l.rot||0)+90+180)%360)-180;redraw()}),
    b('⇋ উল্টান','ডানে-বামে উল্টান',function(l){l.flipX=!l.flipX;redraw()}),
    b('⇅ উল্টান','উপরে-নিচে উল্টান',function(l){l.flipY=!l.flipY;redraw()}),
    b('🔒/🔓','লক বা আনলক',function(l){if(movable(l))l.locked=true;else unlock(l);redraw()}),
    b('🗑 মুছুন','মুছুন (ভুল হলে “আগের” চাপুন)',function(l){removeLayer(l)})]);
  bar.hidden=true;stage.insertBefore(bar,cv.nextSibling);
  document.head.appendChild(el('style',{text:'[data-id] .xsize{display:block}.layerlist{max-height:260px;overflow-y:auto}#xbar{display:flex;gap:4px;overflow-x:auto;margin-top:8px;padding-bottom:4px;justify-content:safe center}#xbar button{flex:none;min-width:40px;min-height:40px;padding:4px 10px;font:inherit;font-size:13px;font-weight:600;border:1px solid #d3d9e3;border-radius:10px;background:#fff;color:#1c2230;cursor:pointer;white-space:nowrap;touch-action:manipulation}#xbar button.on{background:#1c2230;color:#fff}.stage{min-width:0}@media(min-width:801px){#cv{max-height:calc(100vh - 210px)}}.xsize{margin-top:8px;font-size:13px}.xsize summary{cursor:pointer;font-weight:600}.xsize>div:not(.row){display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px}.xsize input[type=number]{width:100%;font:inherit;padding:5px;border:1px solid #d3d9e3;border-radius:7px}.xsize .row>label{width:auto;flex:1}.layer{display:flex;gap:3px;align-items:center;padding:5px 0;border-bottom:1px solid #e4e7ec}.layer .btn{padding:4px 6px}.layer .lname{flex:1;min-width:0;text-align:left;font:inherit;font-size:13px;border:0;background:none;color:inherit;cursor:pointer;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.layer.on .lname{font-weight:700;color:#e11d48}'}));
}
function actions(l){
  var k=[btn(l.hidden?'দেখান':'লুকান',function(){l.hidden=!l.hidden;redraw()}),btn('সামনে',function(){shift(l,1)}),btn('পেছনে',function(){shift(l,-1)}),
    btn('কপি করুন',function(){copyLayer(l)}),btn('মুছুন',function(){removeLayer(l)})];
  return el('div',{},[el('div',{'class':'acts'},k),alignBar(l),sizeInputs(l)]);
}
function filePick(fn){return el('input',{type:'file',accept:'image/*',onchange:function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){fn(r.result)};r.readAsDataURL(f)}})}
function setSrc(l,src){var t=tpl;l.src=src;l.zoom=1;l.px=0;l.py=0;loadImg(src).then(function(i){if(!i)note('ছবিটি লোড হয়নি');if(t===tpl){draw();commit()}})}
function addLayer(l){l.id='add'+Date.now();l.added=true;tpl.layers.push(l);sel=l.id;assets(tpl).then(function(){panel();draw();commit()})}
function textField(l){
  var area=el('textarea',{rows:2,oninput:function(){l.text=this.value;if(l.slot)store('nc_slot_'+l.slot,this.value.trim()?this.value:'');draw()},onchange:commit});area.value=l.text;
  return field(l,l.label||'লেখা',[area,
    select('ফন্ট',FONTS.map(function(f){return[f,f]}),l.font,function(v){l.font=v;assets(tpl).then(function(){draw();commit()})}),
    select('অ্যালাইন',[['left','বামে'],['center','মাঝে'],['right','ডানে']],l.align||'center',function(v){l.align=v;draw();commit()}),
    range('আকার',14,200,1,l.size,function(v){l.size=v}),
    range('ঘোরান',-180,180,1,l.rot||0,function(v){l.rot=v}),
    range('লাইন ফাঁক',1,2,.05,l.lineHeight||1.35,function(v){l.lineHeight=v}),
    color('রং',l.color,function(v){l.color=v}),
    check('বোল্ড',l.weight>=700,function(v){l.weight=v?700:500;assets(tpl).then(draw)}),
    check('ইটালিক',l.italic,function(v){l.italic=v}),
    check('পেছনে রং',l.bg,function(v){l.bg=v?{color:'#c8102e',pad:20,radius:8}:null;panel()}),
    l.bg?color('বক্সের রং',l.bg.color,function(v){l.bg.color=v}):null,
    range('ছায়া',0,40,1,(l.shadow&&l.shadow.blur)||0,function(v){l.shadow=l.shadow||{};l.shadow.blur=v}),
    range('আউটলাইন',0,12,1,(l.stroke&&l.stroke.width)||0,function(v){l.stroke=l.stroke||{color:'#000000'};l.stroke.width=v}),
    color('লাইন রং',(l.stroke&&l.stroke.color)||'#000000',function(v){l.stroke=l.stroke||{width:0};l.stroke.color=v}),
    range('স্বচ্ছতা',.1,1,.05,l.opacity==null?1:l.opacity,function(v){l.opacity=v}),
    actions(l)
  ]);
}
function replaceImage(l,d){
  if(l.type==='logo'){setLogo(d);tpl.layers.forEach(function(x){if(x.type==='logo')setSrc(x,d)})}
  else if(l.slot)slotImage(l.slot,d,function(x){setSrc(l,x)});
  else setSrc(l,d);
}
function toolCss(){
  if($('nc-tool-css'))return;
  document.head.appendChild(el('style',{id:'nc-tool-css',text:'.nct{position:fixed;top:0;left:0;right:0;bottom:0;z-index:9999;background:rgba(10,12,20,.75);display:flex;align-items:center;justify-content:center;padding:10px}.nct>div{background:#fff;color:#101828;border-radius:14px;padding:12px;max-width:640px;width:100%;max-height:100%;overflow:auto;text-align:center}.nct canvas{max-width:100%;touch-action:none;border-radius:6px;background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/18px 18px}.nct .acts{justify-content:center;margin-top:8px}.nct input[type=range]{width:200px;max-width:100%;vertical-align:middle}.nct p{font-size:14px;margin:6px 0}'}));
}
function toolBox(title){
  toolCss();
  var box=el('div'),wrap=el('div',{'class':'nct'},[box]);box.appendChild(el('h4',{text:title}));document.body.appendChild(wrap);
  return{box:box,close:function(){if(wrap.parentNode)wrap.parentNode.removeChild(wrap)}};
}
/* ছবিকে সর্বোচ্চ max পিক্সেলের ক্যানভাসে আনে */
function toCanvas(im,max){
  var k=Math.min(1,max/Math.max(im.width,im.height)),c=el('canvas',{width:Math.max(1,Math.round(im.width*k)),height:Math.max(1,Math.round(im.height*k))});
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c;
}
function withImage(l,fn){
  if(!l.src){note('আগে ছবি যোগ করুন');return}
  var t=tpl;loadImg(l.src).then(function(im){if(t!==tpl)return;if(!im){note('ছবিটি খোলা গেল না');return}fn(toCanvas(im,1400))});
}
function cropTool(l){
  withImage(l,function(src){
    var m=toolBox('✂️ ক্রপ: যে অংশ রাখবেন সেটি বেছে নিন'),c=el('canvas',{width:src.width,height:src.height}),x=c.getContext('2d');
    var r={x:src.width*.08,y:src.height*.08,w:src.width*.84,h:src.height*.84},ratio=0,d=null;
    c.style.maxHeight='55vh';
    function paint(){
      x.clearRect(0,0,c.width,c.height);x.drawImage(src,0,0);x.fillStyle='rgba(0,0,0,.55)';
      x.fillRect(0,0,c.width,r.y);x.fillRect(0,r.y+r.h,c.width,c.height-r.y-r.h);x.fillRect(0,r.y,r.x,r.h);x.fillRect(r.x+r.w,r.y,c.width-r.x-r.w,r.h);
      var u=c.width/(c.getBoundingClientRect().width||c.width);x.strokeStyle='#fff';x.lineWidth=2*u;x.strokeRect(r.x,r.y,r.w,r.h);x.fillStyle='#0a84ff';
      [[r.x,r.y],[r.x+r.w,r.y],[r.x,r.y+r.h],[r.x+r.w,r.y+r.h]].forEach(function(q){x.fillRect(q[0]-8*u,q[1]-8*u,16*u,16*u)});
    }
    function at(e){var b=c.getBoundingClientRect();return{x:Math.max(0,Math.min(c.width,(e.clientX-b.left)*c.width/b.width)),y:Math.max(0,Math.min(c.height,(e.clientY-b.top)*c.height/b.height))}}
    function fit(ax,ay,px,py){ /* স্থির কোনা (ax,ay) থেকে টানা বিন্দু পর্যন্ত */
      var w=Math.abs(px-ax),h=Math.abs(py-ay),sx=px<ax?-1:1,sy=py<ay?-1:1;
      if(ratio){if(w/(h||1)>ratio)w=h*ratio;else h=w/ratio}
      r={x:sx<0?ax-w:ax,y:sy<0?ay-h:ay,w:w,h:h};
    }
    c.onpointerdown=function(e){
      var p=at(e),u=c.width/c.getBoundingClientRect().width,near=26*u,corner=null;
      [[r.x,r.y,r.x+r.w,r.y+r.h],[r.x+r.w,r.y,r.x,r.y+r.h],[r.x,r.y+r.h,r.x+r.w,r.y],[r.x+r.w,r.y+r.h,r.x,r.y]].forEach(function(q){if(!corner&&Math.abs(p.x-q[0])<near&&Math.abs(p.y-q[1])<near)corner=q});
      d=corner?{ax:corner[2],ay:corner[3]}:p.x>r.x&&p.x<r.x+r.w&&p.y>r.y&&p.y<r.y+r.h?{dx:p.x-r.x,dy:p.y-r.y}:{ax:p.x,ay:p.y};
      c.setPointerCapture(e.pointerId);
    };
    c.onpointermove=function(e){
      if(!d)return;var p=at(e);
      if(d.dx!=null){r.x=Math.max(0,Math.min(c.width-r.w,p.x-d.dx));r.y=Math.max(0,Math.min(c.height-r.h,p.y-d.dy))}else fit(d.ax,d.ay,p.x,p.y);
      paint();
    };
    c.onpointerup=c.onpointercancel=function(){d=null};
    function preset(v){ratio=v;var w=c.width,h=c.height;if(v){if(w/h>v)w=h*v;else h=w/v}r={x:(c.width-w)/2,y:(c.height-h)/2,w:w,h:h};paint()}
    m.box.appendChild(c);
    m.box.appendChild(el('div',{'class':'acts'},[btn('যেমন খুশি',function(){ratio=0}),btn('১:১',function(){preset(1)}),btn('৪:৫',function(){preset(.8)}),btn('১৬:৯',function(){preset(16/9)}),btn('ফ্রেমের মাপে',function(){preset(l.w/l.h)})]));
    m.box.appendChild(el('div',{'class':'acts'},[el('button',{type:'button','class':'btn primary',text:'ক্রপ করুন',onclick:function(){
      if(r.w<8||r.h<8)return;var o=el('canvas',{width:Math.round(r.w),height:Math.round(r.h)});o.getContext('2d').drawImage(src,r.x,r.y,r.w,r.h,0,0,o.width,o.height);
      m.close();replaceImage(l,o.toDataURL('image/png'));
    }}),btn('বাতিল',m.close)]));
    paint();
  });
}
/* এক রঙের পটভূমি: চারপাশের কিনারা থেকে মিল থাকা রং মুছে দেয় */
function eraseColor(src,tol){
  var w=src.width,h=src.height,o=el('canvas',{width:w,height:h}),x=o.getContext('2d');x.drawImage(src,0,0);
  var id=x.getImageData(0,0,w,h),a=id.data,edge=[],i;
  for(i=0;i<w;i++){edge.push(i,(h-1)*w+i)}for(i=1;i<h-1;i++){edge.push(i*w,i*w+w-1)}
  var bg=[0,1,2].map(function(k){var v=edge.map(function(p){return a[p*4+k]}).sort(function(m,n){return m-n});return v[v.length>>1]});
  function near(p){var q=p*4,r=a[q]-bg[0],g=a[q+1]-bg[1],b=a[q+2]-bg[2];return a[q+3]<10||Math.sqrt(r*r+g*g+b*b)<=tol}
  var seen=new Uint8Array(w*h),st=[];
  function push(p){if(!seen[p]){seen[p]=1;if(near(p))st.push(p)}}
  edge.forEach(push);
  while(st.length){var p=st.pop(),px=p%w;a[p*4+3]=0;if(px>0)push(p-1);if(px<w-1)push(p+1);if(p>=w)push(p-w);if(p<w*(h-1))push(p+w)}
  x.putImageData(id,0,0);return o;
}
/* মানুষের ছবি: MediaPipe (ব্রাউজারেই চলে, ছবি কোথাও আপলোড হয় না) */
var segmenter=null;
function person(src){
  var base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  if(!segmenter)segmenter=(CFG.segmenter?CFG.segmenter():import(base+'/vision_bundle.mjs').then(function(v){
    return v.FilesetResolver.forVisionTasks(base+'/wasm').then(function(f){return v.ImageSegmenter.createFromOptions(f,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite'},runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false})});
  })).catch(function(e){segmenter=null;throw e});
  return segmenter.then(function(seg){
    var res=seg.segment(src),mask=res.confidenceMasks[res.confidenceMasks.length-1],v=mask.getAsFloat32Array(),mw=mask.width,mh=mask.height;
    var o=el('canvas',{width:src.width,height:src.height}),x=o.getContext('2d');x.drawImage(src,0,0);
    var id=x.getImageData(0,0,o.width,o.height),a=id.data;
    for(var y=0;y<o.height;y++)for(var i=0;i<o.width;i++){
      var q=Math.floor(y*mh/o.height)*mw+Math.floor(i*mw/o.width),k=Math.max(0,Math.min(1,(v[q]-.3)/.4));
      a[(y*o.width+i)*4+3]*=k;
    }
    x.putImageData(id,0,0);if(res.close)res.close();return o;
  });
}
function bgTool(l){
  withImage(l,function(src){
    var m=toolBox('🪄 ব্যাকগ্রাউন্ড মুছুন'),view=el('canvas',{width:src.width,height:src.height}),msg=el('p',{role:'status',text:'ছবির ধরন বেছে নিন'}),out=null,tol=40;
    view.style.maxHeight='50vh';
    function show(c){var x=view.getContext('2d');x.clearRect(0,0,view.width,view.height);x.drawImage(c,0,0)}
    function color_(){out=eraseColor(src,tol);show(out);msg.textContent='কম বা বেশি মুছতে স্লাইডার টানুন'}
    var sl=el('input',{type:'range',min:5,max:140,value:tol,onchange:function(){tol=Number(this.value);color_()}});
    m.box.appendChild(view);m.box.appendChild(msg);
    m.box.appendChild(el('div',{'class':'acts'},[btn('👤 মানুষের ছবি (অটো)',function(){
      msg.textContent='কাজ চলছে… প্রথমবার একটু সময় লাগে';
      person(src).then(function(c){out=c;show(c);msg.textContent='হয়ে গেছে'}).catch(function(){msg.textContent='অটো টুলটি লোড হলো না। ইন্টারনেট দেখে আবার চেষ্টা করুন।'});
    }),btn('🎨 এক রঙের পটভূমি / লোগো',color_)]));
    var lab=el('p',{text:'মোছার মাত্রা '});lab.appendChild(sl);m.box.appendChild(lab);
    m.box.appendChild(el('div',{'class':'acts'},[el('button',{type:'button','class':'btn primary',text:'বসান',onclick:function(){if(!out){msg.textContent='আগে উপরের একটি বোতাম চাপুন';return}m.close();replaceImage(l,out.toDataURL('image/png'))}}),btn('বাতিল',m.close)]));
    show(src);
  });
}
function imageField(l){
  var isLogo=l.type==='logo';
  var tools=el('div',{'class':'acts'},[btn('✂️ ক্রপ',function(){cropTool(l)}),btn('🪄 ব্যাকগ্রাউন্ড মুছুন',function(){bgTool(l)})]);
  var kids=[tools,filePick(function(d){if(isLogo){setLogo(d);tpl.layers.forEach(function(x){if(x.type==='logo')setSrc(x,d)})}else if(l.slot)slotImage(l.slot,d,function(x){setSrc(l,x)});else setSrc(l,d)})];
  if(!isLogo)kids.push(
    check('পুরো ছবি দেখাও (কাটবে না)',l.fit==='contain',function(v){l.fit=v?'contain':'cover';l.zoom=1;l.px=0;l.py=0;panel();draw();commit()}),
    range('জুম',.2,3,.01,l.zoom,function(v){l.zoom=v}),range('ডানে-বামে',-100,100,1,l.px,function(v){l.px=v}),range('উপরে-নিচে',-100,100,1,l.py,function(v){l.py=v}),
    range('উজ্জ্বলতা',50,150,1,l.bright||100,function(v){l.bright=v}),range('কনট্রাস্ট',50,150,1,l.contrast||100,function(v){l.contrast=v}),
    range('সাদাকালো',0,100,1,l.gray||0,function(v){l.gray=v}),check('উল্টান',l.flip,function(v){l.flip=v}),
    range('কোনা গোল',0,200,1,l.radius||0,function(v){l.radius=v}));
  else kids.push(btn('সেভ করা লোগো মুছুন',function(){try{localStorage.removeItem('nc_logo')}catch(e){}tpl.layers.forEach(function(x){if(x.type==='logo')x.src=''});draw();commit()}));
  if(isLogo)kids.push(range('ছোট-বড়',.2,2,.01,l.zoom||1,function(v){tpl.layers.forEach(function(x){if(x.type==='logo')x.zoom=v})}));
  if(isLogo)kids.push(select('স্টাইল',LOGO_STYLES,l.style||'',function(v){tpl.layers.forEach(function(x){if(x.type==='logo')x.style=v});panel();draw();commit()}));
  if(isLogo&&l.style==='ring')kids.push(color('বর্ডারের রং',l.styleColor||'#e11d48',function(v){l.styleColor=v}));
  kids.push(range('ঘোরান',-180,180,1,l.rot||0,function(v){l.rot=v}),range('স্বচ্ছতা',.1,1,.05,l.opacity==null?1:l.opacity,function(v){l.opacity=v}),actions(l));
  return field(l,l.label||(isLogo?'লোগো (একবার দিলে সব টেমপ্লেটে থাকবে)':'ছবি'),kids);
}
function alphaColor(label,val,fn){
  var m=String(val).match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/);
  if(!m)return color(label,val,fn);
  var hex='#'+[1,2,3].map(function(i){return('0'+Number(m[i]).toString(16)).slice(-2)}).join('');
  return color(label,hex,function(v){fn('rgba('+[1,3,5].map(function(i){return parseInt(v.substr(i,2),16)}).join(',')+','+m[4]+')')});
}
function colorFields(p){
  p.appendChild(el('div',{'class':'field'},[el('h4',{text:'ব্যাকগ্রাউন্ড'}),color('রং',tpl.background,function(v){tpl.background=v})]));
  var n=0;
  tpl.layers.forEach(function(l){
    if(l.type!=='rect'||l.fixed)return;n++;
    if(l.border){p.appendChild(el('div',{'class':'field'},[el('h4',{text:'বর্ডার '+n}),color('রং',l.border.color,function(v){l.border.color=v})]));return}
    var kids=l.gradient?l.gradient.stops.map(function(s,i){return alphaColor('রং '+(i+1),s[1],function(v){s[1]=v})}):[alphaColor('রং',l.fill,function(v){l.fill=v})];
    p.appendChild(el('div',{'class':'field'},[el('h4',{text:l.label||'ডিজাইন বক্স '+n})].concat(kids)));
  });
}
function linkBox(){
  if(!CFG.api)return null;
  var inp=el('input',{type:'url',placeholder:'https://...'});
  var go=el('button',{type:'button','class':'btn',text:'আনুন',onclick:function(){
    var u=inp.value.trim(),t=tpl;if(!u)return;note('খবর আনা হচ্ছে...');
    getJSON(CFG.api.replace(/\/+$/,'')+'/?url='+encodeURIComponent(u)).then(function(d){
      if(t!==tpl)return;
      var h=t.layers.filter(function(l){return l.role==='headline'})[0],ph=t.layers.filter(function(l){return l.type==='image'&&!l.locked})[0];
      if(h&&d.title)h.text=d.title;
      if(ph&&d.image)setSrc(ph,CFG.api.replace(/\/+$/,'')+'/?img='+encodeURIComponent(d.image));
      note('');panel();draw();commit();
    }).catch(function(){note('এই লিংক থেকে তথ্য আনা গেল না')});
  }});
  return el('div',{'class':'field'},[el('h4',{text:'খবরের লিংক থেকে শিরোনাম ও ছবি'}),inp,el('div',{'class':'row'},[go])]);
}
var layersOpen=false;
function panel(){
  var p=$('fields');p.textContent='';
  ['text','image','color'].forEach(function(n){$('t-'+n).classList.toggle('on',tab===n)});
  if(tpl.custom)return studioPanel(p);
  cv.style.cursor='';
  var lays=el('details',{'class':'pack'},[el('summary',{text:'📚 সব লেয়ার (উপরে-নিচে, লক-আনলক)'}),layersBox()]);
  lays.open=layersOpen;lays.ontoggle=function(){layersOpen=lays.open};p.appendChild(lays);
  if(tab==='text'){
    var lb=linkBox();if(lb)p.appendChild(lb);
    p.appendChild(btn('+ নতুন লেখা',function(){addLayer({type:'text',label:'নতুন লেখা',text:'নতুন লেখা',x:tpl.width*.15,y:tpl.height*.45,w:tpl.width*.7,size:56,color:tpl.custom?'#111827':'#ffffff',weight:700,font:'Hind Siliguri',shadow:tpl.custom?null:{blur:8}})}));
  }
  if(tab!=='color'&&tpl.layers.some(function(l){return l.slot}))p.appendChild(el('div',{'class':'field'},[el('h4',{text:'দলের লোগো, নেতার ছবি, নাম ও পদ একবার দিলেই সব রাজনৈতিক ফ্রেমে বসবে'}),btn('সেভ করা তথ্য মুছুন',slotClear)]));
  if(tab==='image')vectorBox().forEach(function(n){p.appendChild(n)});
  if(tab==='color'){colorFields(p);customTools(p)}
  else tpl.layers.forEach(function(l){
    if(!movable(l))return;
    if(tab==='text'&&l.type==='text')p.appendChild(textField(l));
    if(tab==='image'&&l.type!=='text')p.appendChild(anyField(l));
  });
  if(tab==='image'){
    var add=filePick(function(d){addLayer({type:'image',label:'বাড়তি ছবি',src:d,fit:'contain',x:tpl.width*.3,y:tpl.height*.3,w:tpl.width*.4,h:tpl.width*.4,zoom:1,px:0,py:0})});
    p.appendChild(el('div',{'class':'field'},[el('h4',{text:'+ বাড়তি ছবি বা স্টিকার'}),add]));
  }
  if(tab==='image')extraFields(p);
  mark();
}
function saveFile(blob,name){var a=el('a',{href:URL.createObjectURL(blob),download:name});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},5000)}
function output(type,cb){
  if(!tpl)return;
  var k=Number($('scale').value),out=el('canvas',{width:tpl.width*k,height:tpl.height*k}),c=out.getContext('2d');
  c.scale(k,k);render(c,tpl,k);if(CFG.afterLimit==='watermark'&&overLimit())watermark(c,tpl.width,tpl.height);
  try{out.toBlob(function(b){if(b)cb(b);else note('ছবি বানানো গেল না, ছোট সাইজ বেছে নিন')},type,.92)}
  catch(e){note('ডাউনলোড করা গেল না। বাইরের ছবি আপলোড করে আবার চেষ্টা করুন।')}
}
/* ---------- plan and quota ---------- */
function cardId(){var s=key(tpl),a=2166136261,b=5381,i,c;for(i=0;i<s.length;i++){c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return(a>>>0).toString(36)+(b>>>0).toString(36)+'x'+s.length.toString(36)}
function used(){try{return JSON.parse(store('nc_used'))||[]}catch(e){return []}}
function showPlan(){
  plan.remaining=Math.max(0,CFG.limit-used().length);
  var badge=$('badge');badge.hidden=!CFG.limit;
  badge.classList.toggle('gold',plan.premium);tick();remind();draw();
}
function bn(n,pad){return n.toLocaleString('bn-BD',{minimumIntegerDigits:pad||1,useGrouping:false})}
function tick(){
  var badge=$('badge'),left=$('left'),ms=plan.premium?Date.parse(plan.expires+'T23:59:59+06:00')-Date.now():0;
  if(plan.premium&&ms<=0){plan.premium=false;approved={};showPlan();account('আপনার প্রিমিয়ামের মেয়াদ শেষ হয়েছে।');return}
  left.hidden=!plan.premium;
  if(!plan.premium){badge.textContent=freeText();return}
  var s=Math.floor(ms/1000),d=Math.floor(s/86400),clock=bn(Math.floor(s%86400/3600),2)+':'+bn(Math.floor(s%3600/60),2)+':'+bn(s%60,2);
  badge.textContent='★ '+(d?bn(d)+' দিন বাকি':clock);
  left.textContent='সময় বাকি: '+(d?bn(d)+' দিন ':'')+clock;
}
function clean(code){return String(code).toUpperCase().replace(/[^A-Z0-9]/g,'')}
function hash(email,code){
  var data=new TextEncoder().encode(email.trim().toLowerCase()+'|'+clean(code));
  return crypto.subtle.digest('SHA-256',data).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2)}).join('')});
}
// GitHub-এর premium.txt: প্রতি লাইনে "হ্যাশ মেয়াদ"
function deviceId(){
  var d=store('nc_device');
  if(!d){d=Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(12)),function(x){return('0'+x.toString(16)).slice(-2)}).join('');store('nc_device',d)}
  return d;
}
function license(action,email,code){
  return fetch(CFG.licenseUrl+'?action='+action+'&email='+encodeURIComponent(email)+'&pin='+encodeURIComponent(code)+'&device='+deviceId(),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()});
}
function lookup(email,code){
  if(CFG.licenseUrl){
    if(!email)return Promise.resolve({found:false,active:false});
    return license('login',email,code).then(function(d){return{found:!!d.ok||d.reason==='expired'||d.reason==='device',expires:d.expires||'',active:!!d.ok,reason:d.reason}});
  }
  if(!repoBase)return Promise.reject(new Error('repo'));
  return Promise.all([Promise.all([hash('',code),hash(email||'',code)]),fetch(repoBase+'premium.txt',{cache:'no-cache'}).then(function(r){if(r.status===404)return '';if(!r.ok)throw new Error(r.status);return r.text()})]).then(function(a){
    var found='';
    a[1].split('\n').forEach(function(line){var p=line.trim().split(/\s+/);if(a[0].indexOf(p[0])>=0&&/^\d{4}-\d\d-\d\d$/.test(p[1])&&p[1]>found)found=p[1]});
    return{found:!!found,expires:found,active:!!found&&Date.parse(found+'T23:59:59+06:00')>=Date.now()};
  });
}
function account(msg){
  var mail=store('nc_email');
  $('who').textContent=plan.premium?'প্রিমিয়াম চালু আছে'+(mail?': '+mail:'')+' (মেয়াদ '+plan.expires+')':'প্রিমিয়াম কিনেছেন? আপনার ইমেইল ও PIN লিখুন';
  $('logout').hidden=!plan.premium;$('loginform').hidden=plan.premium;
  if(msg!==undefined)$('planmsg').textContent=msg;
}
function digits(v){return String(v).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)}).trim()}
function activate(){
  var v=$('code').value.trim(),isMail=v.indexOf('@')>0,pin=clean(digits($('pin').value));
  var mail=isMail?v.toLowerCase():'',code=isMail?pin:clean(v);
  if(!v||(!isMail&&!code)){account('আপনার ইমেইল লিখুন');return}
  if(isMail&&!pin){account('আপনার ৪ সংখ্যার PIN লিখুন');$('pin').focus();return}
  account('যাচাই হচ্ছে...');
  lookup(mail,code).then(function(r){
    if(!r.active){account(r.reason==='device'?'এই অ্যাকাউন্ট আগে থেকেই ২টি ডিভাইসে চালু আছে। একটিতে লগআউট করে আবার চেষ্টা করুন।':r.reason==='locked'?'অনেকবার ভুল PIN দেওয়া হয়েছে। ৬ ঘণ্টা পরে চেষ্টা করুন।':r.found?'মেয়াদ শেষ হয়ে গেছে।':'ইমেইল বা PIN মেলেনি। সদ্য চালু হলে ৫ মিনিট পরে চেষ্টা করুন।');return}
    store('nc_email',mail);store('nc_code',code);expired=false;plan.premium=true;plan.expires=r.expires;showPlan();account('প্রিমিয়াম চালু হয়েছে।');
  }).catch(function(){account('যাচাই করা যায়নি, ইন্টারনেট দেখে আবার চেষ্টা করুন।')});
}
function logout(){if(CFG.licenseUrl&&store('nc_code'))license('logout',store('nc_email'),store('nc_code')).catch(function(){note('সার্ভারে লগআউট জানানো যায়নি, তাই ডিভাইসটি এখনো গোনা হতে পারে।')});store('nc_email','');store('nc_code','');expired=false;plan.premium=false;approved={};showPlan();account('')}
function restorePlan(){
  showPlan();
  var mail=store('nc_email'),code=store('nc_code');
  if(code)lookup(mail,code).then(function(r){plan.premium=r.active;plan.expires=r.expires;expired=r.found&&!r.active;showPlan();account()}).catch(function(){});
}
function gate(done){
  if(!CFG.limit||plan.premium)return done();
  if(isPrem(curItem)){openPlans('👑 এটি প্রিমিয়াম টেমপ্লেট। ডাউনলোড করতে প্রিমিয়াম নিন।');return}
  var u=used();
  var max=CFG.limit+(CFG.afterLimit==='watermark'?markedMax():0);
  if(u.length>=max){openPlans('আপনার ফ্রি '+bn(max)+'টি ডাউনলোড শেষ হয়েছে। আনলিমিটেড ব্যবহারে প্রিমিয়াম নিন।');return}
  u.push(cardId()+'-'+Date.now().toString(36));store('nc_used',JSON.stringify(u));showPlan();
  done();
}
window.ncSendMail=sendMail;   // চ্যাটবটও একই পথে মেইল পাঠায়
function openPlans(msg){$('modal').hidden=false;account(msg||'')}
var lastPin=null;
/* মেইল পাঠানো: web3key থাকলে Web3Forms, না থাকলে FormSubmit */
function sendMail(data){
  // EmailJS: nc-config.js-এ formTemplate থাকলে সব ফর্মের মেইল EmailJS দিয়ে আপনার কাছে আসে
  var ej=CFG.emailjs||{};
  if(ej.service&&ej.formTemplate&&ej.publicKey){
    if(data._honey)return Promise.resolve({success:'true'});
    var name='',email='',lines=[];
    Object.keys(data).forEach(function(k){
      if(k.charAt(0)==='_')return;
      if(k==='name')name=data[k];if(k==='email')email=data[k];
      lines.push(k+': '+data[k]);
    });
    return fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      service_id:ej.service,template_id:ej.formTemplate,user_id:ej.publicKey,
      template_params:{subject:data._subject||'News Card Pro',name:name,email:email,message:lines.join('\n')}})})
    .then(function(r){return r.text().then(function(t){return r.ok?{success:'true'}:{success:'false',message:t}})});
  }
  if(!CFG.web3key)return fetch('https://formsubmit.co/ajax/'+CFG.contact,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)}).then(function(r){return r.json()});
  var f=new FormData();f.append('access_key',CFG.web3key);
  Object.keys(data).forEach(function(k){if(k==='_subject')f.append('subject',data[k]);else if(k==='_honey'){if(data[k])f.append('botcheck','1')}else if(k.charAt(0)!=='_')f.append(k,data[k])});
  return fetch('https://api.web3forms.com/submit',{method:'POST',headers:{Accept:'application/json'},body:f}).then(function(r){return r.json()});
}
function sendPin(r,button){
  var msg=$('a-msg');if(!r||!CFG.contact){msg.textContent='আগে অ্যাক্টিভেশন তৈরি করুন';return}
  var link=location.origin+location.pathname+'#/activate/'+encodeURIComponent(r.mail)+'/'+r.pin;
  // অ্যাডমিন লিংক #/admin/SERVICE_ID/TEMPLATE_ID/PUBLIC_KEY হলে EmailJS দিয়ে যায় (আইডি কোডে রাখা হয় না)
  var ej=location.hash.match(/^#\/admin\/(service_[^\/]+)\/(template_[^\/]+)\/([^\/]+)/);
  if(ej){
    button.disabled=true;msg.textContent=r.mail+' ঠিকানায় PIN যাচ্ছে...';
    fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      service_id:ej[1],template_id:ej[2],user_id:ej[3],
      template_params:{to_email:r.mail,cc_email:CFG.contact,pin:r.pin,expiry:r.date,link:link}})})
    .then(function(x){return x.text().then(function(t){if(!x.ok)throw new Error(t)})})
    .then(function(){msg.textContent=r.mail+' ঠিকানায় PIN পাঠানো হয়েছে।'})
    .catch(function(e){msg.textContent='PIN পাঠানো যায়নি: '+(e.message||'')})
    .then(function(){button.disabled=false});
    return;
  }
  // অন্যথায় FormSubmit
  button.disabled=true;msg.textContent=r.mail+' ঠিকানায় PIN যাচ্ছে...';
  fetch('https://formsubmit.co/ajax/'+CFG.contact,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({
    _subject:'আপনার প্রিমিয়াম PIN',_cc:r.mail,_template:'table','ইমেইল':r.mail,'PIN':r.pin,'মেয়াদ':r.date+' পর্যন্ত','চালু করার লিংক':link,'নিয়ম':'লিংকে চাপুন, অথবা সাইটের প্রিমিয়াম বাটনে ইমেইল ও PIN দিন।'})})
  .then(function(x){return x.json()}).then(function(d){
    if(String(d.success)!=='true')throw new Error(d.message||'');
    msg.textContent=r.mail+' ঠিকানায় PIN পাঠানো হয়েছে (আপনিও একটি কপি পাবেন)।';
  }).catch(function(e){msg.textContent='PIN পাঠানো যায়নি '+(e.message||'')+'। WhatsApp বা ইমেইল অ্যাপ থেকে পাঠান।'})
  .then(function(){button.disabled=false});
}
function sendCode(mail,date,pin){
  lastPin={mail:mail,date:date,pin:pin};
  var msg=$('a-msg'),site=location.origin+location.pathname+'#/activate/'+encodeURIComponent(mail)+'/'+pin;
  var text='আপনার প্রিমিয়াম চালু করতে নিচের লিংকে চাপুন:\n'+site+'\n\nঅথবা সাইটে "প্রিমিয়াম" বাটনে ইমেইল ও PIN দিন\nইমেইল: '+mail+'\nPIN: '+pin+'\nমেয়াদ: '+date+' পর্যন্ত';
  $('a-link').value=site;$('a-wa').href='https://wa.me/?text='+encodeURIComponent(text);$('a-share').hidden=false;
  var link=$('a-mailto');link.href='mailto:'+encodeURIComponent(mail)+'?subject='+encodeURIComponent('আপনার প্রিমিয়াম চালু করুন')+'&body='+encodeURIComponent(text);link.hidden=false;
  msg.textContent='লাইনটি premium.txt-এ যোগ করে Commit করুন, তারপর "গ্রাহকের ইমেইলে PIN পাঠান" বাটন চাপুন।';
}
function copyLine(){
  var t=$('a-line');if(!t.value)return;
  var done=function(){$('a-copy').textContent='কপি হয়েছে ✓';setTimeout(function(){$('a-copy').textContent='লাইন কপি করুন'},2000)};
  var old=function(){t.select();if(document.execCommand('copy'))done()};
  if(navigator.clipboard)navigator.clipboard.writeText(t.value).then(done,old);else old();
}
/* ---------- customer ledger (kept only in this browser) ---------- */
function ledger(){var a;try{a=JSON.parse(store('nc_ledger'))}catch(e){}return Array.isArray(a)?a:[]}
function saveLedger(a){store('nc_ledger',JSON.stringify(a));showLedger()}
function ymd(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function record(mail,pin,date,line){
  var a=ledger(),old=a.filter(function(r){return r.mail===mail})[0];
  var note_=$('a-note').value.trim();
  var r={mail:mail,pin:pin,date:date,line:line,made:ymd(new Date()),note:note_||(old&&old.note)||''};
  saveLedger([r].concat(a.filter(function(x){return x.mail!==mail})));
}
function addMonths(n){
  var mail=$('a-email').value.trim().toLowerCase(),old=ledger().filter(function(r){return r.mail===mail})[0];
  var now=ymd(new Date()),from=old&&old.date>now?old.date:now,p=from.split('-').map(Number);
  var last=new Date(p[0],p[1]-1+n+1,0).getDate();
  $('a-date').value=ymd(new Date(p[0],p[1]-1+n,Math.min(p[2],last)));
}
function showLedger(){
  var box=$('a-list');if(!box)return;box.textContent='';
  var q=$('a-search').value.trim().toLowerCase(),a=ledger(),today=Date.parse(ymd(new Date()));
  $('a-count').textContent=a.length.toLocaleString('bn-BD');
  a.filter(function(r){return!q||(r.mail+' '+(r.note||'')).toLowerCase().indexOf(q)>=0}).sort(function(x,y){return x.date<y.date?-1:1}).forEach(function(r){
    var days=Math.round((Date.parse(r.date)-today)/864e5);
    box.appendChild(el('div',{'class':'cust'+(days<0?' over':days<=7?' soon7':'')},[
      el('b',{text:r.mail}),
      el('span',{text:'PIN: '+r.pin+' · মেয়াদ: '+r.date+' · '+(days<0?'মেয়াদ শেষ':days.toLocaleString('bn-BD')+' দিন বাকি')+(r.note?' · '+r.note:'')}),
      el('div',{'class':'acts'},[
        btn('নবায়ন',function(){$('a-email').value=r.mail;$('a-pin').value=r.pin;$('a-note').value='';$('a-date').value='';addMonths(1);$('a-email').scrollIntoView({behavior:'smooth',block:'center'})}),
        btn('লাইন কপি',function(){$('a-line').value=r.line;copyLine()}),
        btn('PIN পাঠান',function(){sendPin(r,this)}),
        btn('মুছুন',function(){if(confirm(r.mail+' তালিকা থেকে মুছবেন? প্রিমিয়াম বন্ধ করতে premium.txt থেকেও লাইনটি মুছতে হবে।'))saveLedger(ledger().filter(function(x){return x.mail!==r.mail}))})
      ])
    ]));
  });
  if(!box.children.length)box.appendChild(el('p',{text:'এখনো কোনো গ্রাহক নেই'}));
}
function csv(){
  var rows=[['ইমেইল','PIN','মেয়াদ','তৈরির তারিখ','নোট','premium.txt লাইন']].concat(ledger().map(function(r){return[r.mail,r.pin,r.date,r.made,r.note,r.line]}));
  var text=rows.map(function(r){return r.map(function(v){v=String(v==null?'':v);if(/^[=+\-@]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'}).join(',')}).join('\r\n');
  saveFile(new Blob(['\ufeff'+text],{type:'text/csv'}),'customers-'+ymd(new Date())+'.csv');
}
function backup(){saveFile(new Blob([JSON.stringify(ledger())],{type:'application/json'}),'customers-backup-'+ymd(new Date())+'.json')}
function restoreBackup(){
  var f=this.files[0],input=this;if(!f)return;
  var r=new FileReader();r.onload=function(){
    try{var d=JSON.parse(r.result);if(!Array.isArray(d))throw 0;
      d=d.filter(function(x){return x&&typeof x.mail==='string'&&/^\d{4}-\d\d-\d\d$/.test(x.date)});
      var mails=d.map(function(x){return x.mail});saveLedger(d.concat(ledger().filter(function(x){return mails.indexOf(x.mail)<0})));
      $('a-msg').textContent=d.length.toLocaleString('bn-BD')+' জন গ্রাহক ফেরত আনা হয়েছে';
    }catch(e){$('a-msg').textContent='এটি সঠিক ব্যাকআপ ফাইল নয়'}
    input.value='';
  };r.readAsText(f);
}
function ledgerSetup(){
  [1,3,6,12].forEach(function(n){$('m'+n).onclick=function(){addMonths(n)}});
  $('a-search').oninput=showLedger;$('a-csv').onclick=csv;$('a-backup').onclick=backup;$('a-restore').onchange=restoreBackup;showLedger();
}

/* ---------- saved political profile ---------- */
function slotGet(k){return store('nc_slot_'+k)}
function slotImage(k,data,done){
  var im=new Image();im.crossOrigin='anonymous';
  im.onload=function(){
    var s=Math.min(1,700/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    var out=c.toDataURL('image/png');
    try{localStorage.setItem('nc_slot_'+k,out)}catch(e){note('ছবিটি ব্রাউজারে সেভ করা গেল না')}
    done(out);
  };
  im.onerror=function(){done(data)};im.src=data;
}
function slotClear(){
  ['party','leader1','leader2','leader3','me','mark','winner','myname','mypost','myarea'].forEach(function(k){try{localStorage.removeItem('nc_slot_'+k)}catch(e){}});
  $('reset').click();note('সেভ করা রাজনৈতিক তথ্য মুছে ফেলা হয়েছে');
}

function makeLine(){
  var mail=$('a-email').value.trim().toLowerCase(),date=$('a-date').value;
  if(mail.indexOf('@')<1||!date){$('a-msg').textContent='সঠিক ইমেইল ও মেয়াদের তারিখ দিন';return}
  var pin=digits($('a-pin').value),pins={};
  try{pins=JSON.parse(store('nc_pins'))||{}}catch(e){}
  if(!pin)pin=pins[mail]||String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000);
  if(!/^\d{4}$/.test(pin)){$('a-msg').textContent='PIN ঠিক ৪ সংখ্যার হতে হবে';return}
  pins[mail]=pin;store('nc_pins',JSON.stringify(pins));$('a-pin').value=pin;
  hash(mail,pin).then(function(h){var line=CFG.licenseUrl?[mail,pin,date].join('\t'):h+' '+date;$('a-line').value=line;record(mail,pin,date,line);sendCode(mail,date,pin)});
}
/* ---------- ডাউনলোডের পর শেয়ার বক্স ---------- */
function shareBox(blob,name){
  var old=$('sharebox');if(old)old.remove();
  if(!curItem)return;
  var custom=!!(curItem.data&&curItem.data.custom),link=location.origin+location.pathname+(custom?'#/studio':'#/editor/'+encodeURIComponent(curItem.id));
  var text='আমি এখানে ফটো কার্ড বানালাম। আপনিও বানান:';
  var ua=navigator.userAgent,ios=/iPhone|iPad|iPod/i.test(ua),android=/Android/i.test(ua),pic=URL.createObjectURL(blob),file=null;
  try{file=new File([blob],name,{type:blob.type})}catch(e){}
  var canFile=!!(file&&navigator.canShare&&navigator.canShare({files:[file]}));
  var where=inApp?'এই ব্রাউজারে ফাইল না-ও নামতে পারে। না পেলে Chrome বা Safari-তে খুলে আবার ডাউনলোড করুন।'
    :ios?'Files অ্যাপের Downloads ফোল্ডারে দেখুন। গ্যালারিতে রাখতে নিচের শেয়ার বোতাম চেপে “Save Image” বাছুন।'
    :android?'গ্যালারির Download অ্যালবামে বা ফাইল ম্যানেজারের Downloads ফোল্ডারে দেখুন।'
    :'কম্পিউটারের Downloads ফোল্ডারে দেখুন।';
  function close(){box.remove();URL.revokeObjectURL(pic);window.removeEventListener('hashchange',close)}
  function out(label,href){return el('a',{'class':'btn',href:href,target:'_blank',rel:'noopener',text:label})}
  var copy=el('button',{type:'button','class':'btn',text:'লিংক কপি',onclick:function(){
    var b=this;function done(t){b.textContent=t}
    if(!navigator.clipboard)return done('কপি করা গেল না');
    navigator.clipboard.writeText(link).then(function(){done('কপি হয়েছে ✓')},function(){done('কপি করা গেল না')});
  }});
  var box=el('div',{'class':'modal',id:'sharebox',onclick:function(e){if(e.target===this)close()}},[el('div',{'class':'box',role:'dialog','aria-label':'শেয়ার করুন'},[
    el('button',{type:'button','class':'x',text:'×','aria-label':'বন্ধ করুন',onclick:close}),
    el('h2',{text:'ডাউনলোড শুরু হয়েছে 🎉'}),
    el('img',{src:pic,alt:'আপনার কার্ড',style:'max-width:100%;max-height:30vh;border-radius:10px;margin:10px auto;display:block'}),
    el('p',{text:where}),
    el('p',{'class':'hint',text:'ফাইলের নাম: '+name}),
    el('div',{'class':'acts',style:'justify-content:center;margin-top:12px'},[
      canFile?el('button',{type:'button','class':'btn primary',text:'📤 ছবিটি শেয়ার করুন',onclick:function(){navigator.share({files:[file]}).catch(function(){})}}):null,
      el('button',{type:'button','class':'btn',text:'⬇️ আবার ডাউনলোড',onclick:function(){saveFile(blob,name)}})
    ]),
    el('p',{style:'margin-top:16px;border-top:1px solid #e2e8f0;padding-top:12px',text:custom?'বন্ধুদেরও এই টুলটি পাঠান:':'বন্ধুদেরও এই ডিজাইনের লিংক পাঠান:'}),
    el('div',{'class':'acts',style:'justify-content:center'},[
      out('WhatsApp','https://wa.me/?text='+encodeURIComponent(text+' '+link)),
      out('Facebook','https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(link)),
      copy
    ])
  ])]);
  document.body.appendChild(box);window.addEventListener('hashchange',close);
}
function download(){var t=$('format').value;output(t,function(b){gate(function(){var name='newscard-'+Date.now()+(t==='image/png'?'.png':'.jpg');saveFile(b,name);shareBox(b,name)})})}
function share(){output('image/png',function(b){
  var f=new File([b],'newscard.png',{type:'image/png'});
  if(!(navigator.canShare&&navigator.canShare({files:[f]}))){note('এই ব্রাউজারে শেয়ার করা যায় না, ডাউনলোড বাটন ব্যবহার করুন');return}
  gate(function(){navigator.share({files:[f]}).catch(function(e){if(e.name==='NotAllowedError')note('আবার শেয়ার বাটন চাপুন')})});
})}
function designs(mode,fn){
  function fail(){note('এই ব্রাউজারে ডিজাইন সেভ করা যাচ্ছে না')}
  try{
    var q=indexedDB.open('nc_designs',1);
    q.onupgradeneeded=function(){q.result.createObjectStore('d')};q.onerror=fail;
    q.onsuccess=function(){var db=q.result,tx=db.transaction('d',mode);tx.oncomplete=function(){db.close()};tx.onabort=fail;fn(tx.objectStore('d'),tx)};
  }catch(e){fail()}
}
function saveDesign(){
  if(!tpl||!curItem)return;
  var data=JSON.stringify(tpl,function(k,v){return k.charAt(0)==='_'?undefined:v}),id=curItem.id;
  designs('readwrite',function(st,tx){st.put(data,id);tx.addEventListener('complete',function(){note('ডিজাইন এই ব্রাউজারে সেভ হয়েছে। পরে "ডিজাইন খুলুন" চাপলে ফিরে পাবেন।')})});
}
function openDesign(){
  if(!tpl||!curItem)return;
  var id=curItem.id;
  designs('readonly',function(st){var q=st.get(id);q.onsuccess=function(){
    if(!curItem||curItem.id!==id)return;
    if(!q.result){note('এই টেমপ্লেটে আগে কোনো ডিজাইন সেভ করা হয়নি');return}
    var t=JSON.parse(q.result);sel=null;tpl=t;$('size').value='';restore(t);commit();note('সেভ করা ডিজাইন খোলা হয়েছে');
  }});
}

/* ---------- অটো-সেভ: রিলোড বা ফোন কলে কাজ হারাবে না ---------- */
var autoId=null,autoBase='',autoTimer=0,AUTO_AGE=864e5; /* ২৪ ঘণ্টা */
function autoSave(){
  clearTimeout(autoTimer);
  if(!tpl||!curItem||autoId!==curItem.id)return;
  var k='auto:'+autoId;
  if(key(tpl)===autoBase){designs('readwrite',function(st){st['delete'](k)});return}
  var rec={t:Date.now(),data:JSON.stringify(tpl,function(n,v){return n.charAt(0)==='_'?undefined:v})};
  designs('readwrite',function(st){st.put(rec,k)});
}
function autoLater(){clearTimeout(autoTimer);autoTimer=setTimeout(autoSave,600)}
function autoBar(on){
  var old=$('autobar');if(old)old.remove();if(!on)return;
  var ed=$('editor').querySelector('.editor');
  var bar=el('div',{'class':'msg',id:'autobar',role:'status'},[el('span',{text:'আপনার আগের কাজ ফিরিয়ে আনা হয়েছে। '}),
    btn('নতুন করে শুরু করুন',function(){autoBar(false);hi=0;restore(copy(hist[0]));designs('readwrite',function(st){st['delete']('auto:'+autoId)})}),
    btn('✕',function(){autoBar(false)})]);
  ed.parentNode.insertBefore(bar,ed);
}
function autoRestore(id,want){
  designs('readonly',function(st){var q=st.get('auto:'+id);q.onsuccess=function(){
    var r=q.result,t;
    if(!r||Date.now()-r.t>AUTO_AGE)return;
    try{t=JSON.parse(r.data)}catch(e){return}
    assets(t).then(function(){
      if(location.hash!==want||!curItem||curItem.id!==id||hi!==0||drag||pinch)return;
      tpl=t;sel=null;commit();panel();draw();autoBar(true);
    });
  }});
}

/* ---------- ফেসবুক/মেসেঞ্জারের ভেতরের ব্রাউজার ---------- */
var inApp=/FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Line\/|; wv\)/i.test(navigator.userAgent);
function inAppWarn(){
  if(!inApp||$('inapp'))return;
  var android=/Android/i.test(navigator.userAgent);
  function target(){ /* যে টেমপ্লেট খোলা আছে সেটিই বাইরে খুলবে */
    var h=/^#\/(editor\/|studio)/.test(location.hash)?location.hash:'';
    return{query:h?'?nc='+encodeURIComponent(h):'',hash:h};
  }
  var say=el('span',{text:'এই ব্রাউজারে ডাউনলোড আটকে যেতে পারে। '+(android?'':'উপরের ⋯ মেনু থেকে “Open in browser” চাপুন, অথবা লিংক কপি করে Safari-তে খুলুন।')});
  var go=android?btn('Chrome-এ খুলুন',function(){
    var t=target(),full=location.origin+location.pathname+t.query;
    location.href='intent://'+location.host+location.pathname+t.query+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(full)+';end';
  }):btn('লিংক কপি',function(){
    var b=this,u=location.origin+location.pathname+target().hash;
    if(!navigator.clipboard){window.prompt('লিংকটি কপি করুন',u);return}
    navigator.clipboard.writeText(u).then(function(){b.textContent='কপি হয়েছে ✓'},function(){window.prompt('লিংকটি কপি করুন',u)});
  });
  var bar=el('div',{id:'inapp',role:'alert',style:'display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:8px 12px;background:#fff7e0;border-bottom:1px solid #f0d58a;font-size:14px;text-align:center'},
    [say,go,btn('✕',function(){bar.remove()})]);
  document.body.insertBefore(bar,document.body.firstChild);
}

/* ---------- pages ---------- */
function lazy(node,fn){
  if(!window.IntersectionObserver)return fn();
  var o=new IntersectionObserver(function(en){if(en[0].isIntersecting){o.disconnect();fn()}},{rootMargin:'200px'});o.observe(node);
}
function tile(item){
      var thumb=item.thumbnail?el('img',{src:url(item.thumbnail),alt:item.name,loading:'lazy'}):el('canvas',{width:400,height:400});
      var node=el('button',{type:'button','class':'card',onclick:function(){location.hash='#/editor/'+item.id}},[thumb,el('span',{text:item.name}),isPrem(item)?el('em',{'class':'crown',text:'👑 প্রিমিয়াম'}):null,favStar(item.id)]);
      if(!item.thumbnail)lazy(thumb,function(){load(item).then(function(raw){var t=prepare(raw);assets(t).then(function(){thumb.width=t.width/2;thumb.height=t.height/2;var c=thumb.getContext('2d');c.scale(.5,.5);render(c,t,.5)})}).catch(function(){})});
  return node;
}
/* ---------- পছন্দ ও সাম্প্রতিক টেমপ্লেট ---------- */
function ids(k){try{var a=JSON.parse(store(k));return Array.isArray(a)?a:[]}catch(e){return []}}
function addRecent(id){var a=ids('nc_recent').filter(function(x){return x!==id});a.unshift(id);store('nc_recent',JSON.stringify(a.slice(0,8)))}
function favMark(s,on){s.textContent=on?'★':'☆';s.setAttribute('aria-pressed',String(on));s.setAttribute('aria-label',on?'পছন্দ থেকে সরান':'পছন্দে রাখুন')}
function favStar(id){
  function flip(e){
    e.preventDefault();e.stopPropagation();
    var a=ids('nc_fav'),on=a.indexOf(id)<0;
    a=a.filter(function(x){return x!==id});if(on)a.unshift(id);store('nc_fav',JSON.stringify(a));
    Array.prototype.forEach.call(document.querySelectorAll('.fav'),function(s){if(s.getAttribute('data-fav')===id)favMark(s,on)});
    mine();
  }
  var s=el('span',{'class':'fav',role:'button',tabindex:'0','data-fav':id,onclick:flip,onkeydown:function(e){if(e.key==='Enter'||e.key===' ')flip(e)}});
  favMark(s,ids('nc_fav').indexOf(id)>=0);return s;
}
function mine(){
  var old=$('mine-sec');if(old)old.remove();
  var before=$('fresh-sec')||$('popular-sec');if(!before)return;
  function items(k){return ids(k).map(function(id){return list.filter(function(i){return i.id===id})[0]}).filter(Boolean)}
  var rows=[['⭐ আপনার পছন্দ',items('nc_fav')],['🕘 সাম্প্রতিক',items('nc_recent')]].filter(function(r){return r[1].length});
  var quick=document.querySelector('.quick'),jump=quick&&quick.querySelector('[data-go="mine-sec"]');
  if(!rows.length){if(jump)jump.remove();return}
  var kids=[];rows.forEach(function(r){kids.push(el('h3',{text:r[0]}),el('div',{'class':'minerow'},r[1].map(tile)))});
  before.parentNode.insertBefore(el('section',{id:'mine-sec'},kids),before);
  if(quick&&!jump)quick.insertBefore(el('button',{type:'button','data-go':'mine-sec',text:'আমার'}),quick.firstElementChild);
}

/* ---------- আসন্ন দিবস ---------- */
// [তারিখ, নাম, ফ্রেমের id, চাঁদ দেখার উপর নির্ভরশীল কি না]  nc-config.js-এ days:[...] দিলে সেটিই দেখাবে
var DAYS=[
  ['2027-02-09','পবিত্র রমজান শুরু','',1],
  ['2027-02-21','শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস','frame-ekushey'],
  ['2027-03-10','ঈদুল ফিতর','frame-eid',1],
  ['2027-03-26','স্বাধীনতা ও জাতীয় দিবস','frame-victory-day'],
  ['2027-04-14','পহেলা বৈশাখ','frame-boishakh'],
  ['2027-05-17','ঈদুল আজহা','frame-eid',1],
  ['2027-12-16','মহান বিজয় দিবস','frame-victory']
];
function upcoming(){
  var old=$('days-sec');if(old)old.remove();
  var now=Math.floor((Date.now()+216e5)/864e5);   // বাংলাদেশের আজকের তারিখ
  var next=(CFG.days||DAYS).map(function(d){return{date:d[0],name:d[1],id:d[2],moon:d[3],left:Date.parse(d[0])/864e5-now}})
    .filter(function(d){return d.left>=0}).sort(function(a,b){return a.left-b.left}).slice(0,4);
  var before=$('studio')||$('popular-sec');if(!next.length||!before)return;
  if(!$('days-css'))document.head.appendChild(el('style',{id:'days-css',text:'#days-sec{scroll-margin-top:90px}.days{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.day{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px 10px}.day.soon{border-color:var(--brand);background:#fff1f2}.day b{font-size:30px;line-height:1.2;color:var(--brand)}.day strong{font-size:15px;line-height:1.4}.day small{color:#64748b}.day .btn{margin-top:auto;text-decoration:none;font-size:13px;padding:6px 12px}@media(max-width:800px){.days{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}}'}));
  var grid=el('div',{'class':'days'},next.map(function(d){
    var item=list.filter(function(i){return i.id===d.id})[0];
    return el('div',{'class':'day'+(d.left<=21?' soon':'')},[
      el('b',{text:d.left?bn(d.left):'আজ'}),
      el('small',{text:d.left?'দিন বাকি':'🎉'}),
      el('strong',{text:d.name}),
      el('small',{text:(d.moon?'আনুমানিক ':'')+new Date(d.date+'T12:00:00+06:00').toLocaleDateString('bn-BD',{day:'numeric',month:'long',timeZone:'Asia/Dhaka'})}),
      el('a',{'class':'btn'+(item?' primary':''),href:item?'#/editor/'+item.id:'#/studio',text:item?(isPrem(item)?'👑 ফ্রেম বানান':'ফ্রেম বানান'):'নিজে ডিজাইন করুন'})
    ]);
  }));
  before.parentNode.insertBefore(el('section',{id:'days-sec'},[el('h2',{'class':'sec',text:'আসন্ন দিবস'}),grid]),before);
  var quick=document.querySelector('.quick');
  if(quick&&!quick.querySelector('[data-go="days-sec"]'))quick.insertBefore(el('button',{type:'button','data-go':'days-sec',text:'আসন্ন দিবস'}),quick.firstElementChild);
}
/* ---------- নতুন ডিজাইন ---------- */
// nc-config.js-এর fresh:{'টেমপ্লেট-id':'যোগ করার তারিখ'} থেকে আসে, ১৪ দিন পর নিজে সরে যায়
function freshDesigns(){
  var old=$('fresh-sec');if(old)old.remove();
  var f=CFG.fresh||{},now=Date.now();
  var items=Object.keys(f).filter(function(id){var age=now-Date.parse(f[id]+'T00:00:00+06:00');return age>=0&&age<14*864e5})
    .sort(function(a,b){return f[b].localeCompare(f[a])})
    .map(function(id){return list.filter(function(i){return i.id===id})[0]}).filter(Boolean).slice(0,8);
  var before=$('popular-sec');if(!items.length||!before)return;
  if(!$('fresh-css'))document.head.appendChild(el('style',{id:'fresh-css',text:'#fresh-sec{scroll-margin-top:90px}#fresh-sec .card:after{content:"নতুন";position:absolute;top:8px;right:8px;background:#059669;color:#fff;border-radius:99px;padding:2px 10px;font-size:12px;font-weight:700}'}));
  var grid=el('div',{'class':'grid featured'},items.map(function(i){return tile(i)}));
  before.parentNode.insertBefore(el('section',{id:'fresh-sec'},[el('h2',{'class':'sec',text:'নতুন ডিজাইন'}),grid]),before);
  var quick=document.querySelector('.quick');
  if(quick&&!quick.querySelector('[data-go="fresh-sec"]'))quick.insertBefore(el('button',{type:'button','data-go':'fresh-sec',text:'নতুন ডিজাইন'}),quick.firstElementChild);
}
function home(){
  var news=list.filter(function(i){return i.category!==FRAME_CAT});
  $('total').textContent=news.length.toLocaleString('bn-BD');
  tpl=null;$('editor').hidden=true;$('home').hidden=false;
  var cats=[];news.forEach(function(i){if(i.category&&cats.indexOf(i.category)<0)cats.push(i.category)});
  var bar=$('cats'),cat='';bar.textContent='';
  function show(){
    var q=$('search').value.trim().toLowerCase(),g=$('grid');g.textContent='';
    Array.prototype.forEach.call(bar.children,function(b){b.classList.toggle('on',b.getAttribute('data-c')===cat)});
    news.filter(function(i){return(!cat||i.category===cat)&&(!q||i.name.toLowerCase().indexOf(q)>=0)}).forEach(function(item){g.appendChild(tile(item))});
    if(!g.children.length)g.appendChild(el('p',{text:'কোনো টেমপ্লেট পাওয়া যায়নি'}));
  }
  if(cats.length>1)[''].concat(cats).forEach(function(c){bar.appendChild(el('button',{type:'button','class':'btn small','data-c':c,text:c||'সব',onclick:function(){cat=c;show()}}))});
  $('search').oninput=show;show();
  $('search').parentNode.insertBefore(newsBox(),$('search'));
  [['featured',['frame-newyear','frame-victory-day','frame-party-green','frame-birthday']],['popular',['frame-pol-news-red','frame-statement','frame-vote-symbol','frame-demand']]].forEach(function(r){
    var box=$(r[0]);if(!box)return;box.textContent='';
    r[1].forEach(function(id){var it=list.filter(function(i){return i.id===id})[0];if(it)box.appendChild(tile(it))});
  });
  upcoming();freshDesigns();mine();
  var fr=list.filter(function(i){return i.category===FRAME_CAT}),groups=[],fb=$('fcats');fb.textContent='';
  fr.forEach(function(i){var g=i.group||(i.data&&i.data.group)||'অন্যান্য';i.group=g;if(groups.indexOf(g)<0)groups.push(g)});
  groups.sort(function(a,b){return rank(a)-rank(b)});
  function rank(g){var n=FRAME_ORDER.indexOf(g);return n<0?99:n}
  function fshow(){
    var box=$('fgrid');box.textContent='';
    Array.prototype.forEach.call(fb.children,function(b){b.classList.toggle('on',b.getAttribute('data-c')===fgroup)});
    fr.forEach(function(i){if(!fgroup||i.group===fgroup)box.appendChild(tile(i))});
  }
  [''].concat(groups).forEach(function(g){
    var n=g?fr.filter(function(i){return i.group===g}).length:fr.length;
    fb.appendChild(el('button',{type:'button','class':'btn small','data-c':g,text:(g||'সব')+' ('+n.toLocaleString('bn-BD')+')',onclick:function(){fgroup=g;fshow()}}))});
  fshow();
}
function addFrames(){var have=list.map(function(i){return i.id});list=list.concat(frames().filter(function(t){return have.indexOf(t.id)<0}).map(function(t){return{id:t.id,name:t.name,category:FRAME_CAT,group:t.group,data:t}}))}
function load(item){return item.data?Promise.resolve(item.data):getJSON(url(item.file))}
function orgBar(item){
  var old=$('orgbar');if(old)old.remove();
  if(!(item.data&&item.data.org))return;
  var link=location.origin+location.pathname+'#/editor/'+item.id,bar=$('editor').querySelector('.bar');
  var copy=el('button',{type:'button','class':'btn small',text:'লিংক কপি',onclick:function(){
    var b=this;if(!navigator.clipboard){b.textContent='কপি করা গেল না';return}
    navigator.clipboard.writeText(link).then(function(){b.textContent='কপি হয়েছে ✓'},function(){b.textContent='কপি করা গেল না'});
  }});
  bar.parentNode.insertBefore(el('div',{'class':'msg',id:'orgbar'},[
    el('p',{text:'আপনার ছবি ও নাম দিন, তারপর ডাউনলোড করুন। সদস্যদের এই ফ্রেমের লিংক পাঠান:'}),
    el('div',{'class':'acts'},[copy,el('a',{'class':'btn small',target:'_blank',rel:'noopener',href:'https://wa.me/?text='+encodeURIComponent(item.name+' ফ্রেমে ছবি বসান: '+link),text:'WhatsApp'})])
  ]),bar.nextSibling);
}
function open(item){
  orgBar(item);autoBar(false);autoId=null;
  $('home').hidden=true;$('editor').hidden=false;$('title').textContent=item.name;tpl=null;sel=null;tab=item.category===FRAME_CAT?'image':'text';curItem=item;$('size').value='';$('bulk-msg').textContent='';$('bulk-text').value='';bulkCount();
  $('fields').textContent='';ctx.clearRect(0,0,cv.width,cv.height);
  if(item.data&&item.data.custom){if(newsEl&&newsEl.parentNode)newsEl.parentNode.removeChild(newsEl)}else $('fields').parentNode.insertBefore(newsBox(),$('fields'));
  window.scrollTo(0,0);var want=location.hash;if(!(item.data&&item.data.custom))addRecent(item.id);
  load(item).then(function(raw){
    var t=prepare(raw);
    return assets(t).then(function(){if(location.hash!==want)return;orig=raw;fresh(t);cv.width=t.width;cv.height=t.height;panel();draw();autoRestore(item.id,want);note(isPrem(item)&&!plan.premium?'👑 প্রিমিয়াম টেমপ্লেট: প্রিভিউ দেখতে পারবেন, ডাউনলোডে প্রিমিয়াম লাগবে।':'')});
  }).catch(function(e){note('টেমপ্লেট লোড হয়নি: '+e.message)});
}
function brandForm(){
  var b=brand();$('b-name').value=b.name||'';$('b-site').value=b.site||'';
  $('b-preview').hidden=!logo();if(logo())$('b-preview').src=logo();
}
function openBrand(){brandForm();$('brandbox').hidden=false}
function saveBrand(){
  store('nc_brand',JSON.stringify({name:$('b-name').value.trim(),site:$('b-site').value.trim()}));
  $('brandbox').hidden=true;route();note('সেভ হয়েছে। এখন থেকে সব টেমপ্লেটে নিজে থেকে বসবে।');
}
function orderSetup(){
  if(!CFG.contact)return;
  var months=1,plans=CFG.plans||{},box=$('plans'),names={1:'১ মাস',3:'৩ মাস',6:'৬ মাস',12:'১২ মাস'};
  function pick(n){months=n;Array.prototype.forEach.call(box.children,function(b){b.classList.toggle('on',Number(b.getAttribute('data-m'))===n);b.setAttribute('aria-pressed',Number(b.getAttribute('data-m'))===n)})}
  renderPlans=function(){
    var p=couponPercent($('coupon').value);
    Array.prototype.forEach.call(box.children,function(b){var n=Number(b.getAttribute('data-m'));b.lastChild.textContent=cut(plans[n],p)||'দাম জেনে নিন'});
    $('coupon-msg').textContent=$('coupon').value.trim()?(p?'কুপন যোগ হয়েছে: '+bn(p)+'% ছাড়':'কুপনটি সঠিক নয় বা মেয়াদ শেষ'):'';
  };
  $('coupon').oninput=function(){renderPlans()};
  [1,3,6,12].forEach(function(n){box.appendChild(el('button',{type:'button','class':'plan','data-m':n,onclick:function(){pick(n)}},[el('b',{text:names[n]}),el('span',{text:plans[n]||'দাম জেনে নিন'})]))});
  pick(1);
  $('payto').textContent=CFG.payinfo||'টাকা পাঠানোর আগে WhatsApp +'+(CFG.whatsapp||'')+' থেকে পেমেন্ট নম্বর জেনে নিন।';
  $('order').hidden=false;
  if(location.hash==='#order')setTimeout(function(){$('order').scrollIntoView()},300);
  $('buy2').hidden=false;
  $('buy2').onclick=goOrder;
  $('oform').onsubmit=function(e){
    e.preventDefault();
    var f=this,btn_=f.querySelector('button[type=submit]'),msg=$('omsg'),v={};
    Array.prototype.forEach.call(f.elements,function(x){if(x.name)v[x.name]=x.value.trim()});
    btn_.disabled=true;msg.textContent='পাঠানো হচ্ছে...';
    sendMail({
      _subject:'প্রিমিয়াম অর্ডার: '+names[months]+' — '+v.email,_template:'table',_honey:v._honey,
      'Package':names[months]+(plans[months]?' ('+cut(plans[months],couponPercent(v.coupon))+')':''),'Coupon':couponPercent(v.coupon)?clean(v.coupon)+' ('+couponPercent(v.coupon)+'%)':'নেই',name:v.name,email:v.email,'Payment method':v.method,'Sender number':v.sender,'Transaction ID':v.trxid,'Amount':v.amount,'Payment time':v.time.replace('T',' ')})
    .then(function(d){
      if(String(d.success)!=='true')throw new Error(d.message);
      f.reset();pick(1);renderPlans();msg.textContent='ধন্যবাদ! পেমেন্ট যাচাই করে আপনার ইমেইলে PIN পাঠানো হবে।';
    }).catch(function(err){
      msg.textContent='ফর্ম থেকে পাঠানো গেল না'+(err&&err.message?' (সার্ভারের বার্তা: '+err.message+')':'')+'। নিচের বোতামে চেপে একই তথ্য WhatsApp-এ পাঠান। ';
      var text='প্রিমিয়াম অর্ডার\nপ্যাকেজ: '+names[months]+'\nনাম: '+v.name+'\nইমেইল: '+v.email+'\nমাধ্যম: '+v.method+'\nযে নম্বর থেকে: '+v.sender+'\nট্রানজেকশন আইডি: '+v.trxid+'\nটাকা: '+v.amount+'\nসময়: '+v.time+(v.coupon?'\nকুপন: '+v.coupon:'');
      msg.appendChild(el('a',{'class':'btn primary',href:'https://wa.me/'+(CFG.whatsapp||'8801822922882')+'?text='+encodeURIComponent(text),target:'_blank',rel:'noopener',text:'WhatsApp-এ পাঠান'}));
    })
    .then(function(){btn_.disabled=false});
  };
}
function siteSetup(){
  orderSetup();
  Array.prototype.forEach.call(document.querySelectorAll('[data-brand]'),function(b){b.onclick=openBrand});
  Array.prototype.forEach.call(document.querySelectorAll('[data-plans]'),function(b){b.onclick=function(){openPlans('')}});
  $('b-save').onclick=saveBrand;
  $('to-frames').onclick=function(){$('frames').scrollIntoView({behavior:'smooth'})};
  $('b-close').onclick=function(){$('brandbox').hidden=true};
  $('brandbox').onclick=function(e){if(e.target===this)this.hidden=true};
  $('b-file').onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){setLogo(r.result);brandForm()};r.readAsDataURL(f)};
  $('b-remove').onclick=function(){store('nc_logo','');$('b-file').value='';brandForm()};
  $('price2').textContent=CFG.price||'যোগাযোগ করুন';
  var n=(CFG.whatsapp||'').replace(/\D/g,'');
  $('support').hidden=!n;
  if(n){$('s-num').textContent='+'+n;$('s-wa').href='https://wa.me/'+n;
    $('s-copy').onclick=function(){var btn=this;if(navigator.clipboard)navigator.clipboard.writeText('+'+n).then(function(){btn.textContent='কপি হয়েছে ✓'})}}
}
function fromLink(){
  var q=location.search.match(/[?&]nc=([^&]+)/);
  if(q){ /* "Chrome-এ খুলুন" থেকে আসা লিংক */
    var h='';try{h=decodeURIComponent(q[1])}catch(e){}
    var rest=location.search.replace(/([?&])nc=[^&]+&?/,'$1').replace(/[?&]$/,'');
    history.replaceState(null,'',location.pathname+rest+(/^#\/(editor\/|studio)/.test(h)?h:location.hash));
  }
  var m=location.hash.match(/^#\/activate\/([^\/]+)(?:\/([A-Za-z0-9-]+))?$/);if(!m)return;
  history.replaceState(null,'',location.pathname+location.search+'#/');
  var first='';try{first=decodeURIComponent(m[1])}catch(e){return}
  $('code').value=first;$('pin').value=m[2]||'';openPlans('');activate();
}
/* ---------- নিজের ডিজাইন (খালি ক্যানভাস) ---------- */
function customItem(id){
  var m=String(id).match(/^custom-(\d{3,4})x(\d{3,4})$/);if(!m)return null;
  var w=Math.min(3000,Math.max(200,+m[1])),h=Math.min(3000,Math.max(200,+m[2]));
  return{id:id,name:'নিজের ডিজাইন ('+w+'×'+h+')',data:{width:w,height:h,background:'#ffffff',custom:true,layers:[]}};
}
function customTools(p){
  p.appendChild(el('div',{'class':'field'},[el('h4',{text:'দুই রঙের ব্যাকগ্রাউন্ড'}),
    check('চালু',!!tpl.bg2,function(v){tpl.bg2=v?'#e11d48':'';panel()})].concat(tpl.bg2?[
    color('দ্বিতীয় রং',tpl.bg2,function(v){tpl.bg2=v}),range('দিক',0,360,5,tpl.bgAngle||0,function(v){tpl.bgAngle=v})]:[])));
  p.appendChild(el('div',{'class':'field'},[el('h4',{text:'ব্যাকগ্রাউন্ড ছবি'}),filePick(function(d){
    var l={id:'bg'+Date.now(),added:true,type:'image',label:'ব্যাকগ্রাউন্ড ছবি',src:d,x:0,y:0,w:tpl.width,h:tpl.height,zoom:1,px:0,py:0};
    tpl.layers.unshift(l);assets(tpl).then(function(){tab='image';sel=l.id;panel();draw();commit()});
  })]));
}
function paintBg(c,t){
  if(t.bg2){
    var a=(t.bgAngle||0)*Math.PI/180,cx=t.width/2,cy=t.height/2,dx=Math.sin(a)*t.width/2,dy=Math.cos(a)*t.height/2,g=c.createLinearGradient(cx-dx,cy-dy,cx+dx,cy+dy);
    g.addColorStop(0,t.background||'#ffffff');g.addColorStop(1,t.bg2);c.fillStyle=g;
  }else c.fillStyle=t.background||'#fff';
  c.fillRect(0,0,t.width,t.height);
}

/* ---------- ডিজাইন স্টুডিও পেজ (#/studio) ---------- */
var stool='text',pen={color:'#e11d48',width:10};
var TOOLS=[['text','✏️','লেখা'],['image','🖼️','ছবি'],['shape','🔷','শেপ'],['icon','📱','আইকন'],['sticker','⭐','স্টিকার/QR'],['draw','🖌️','আঁকা'],['bg','🎨','ব্যাকগ্রাউন্ড'],['layers','📚','লেয়ার']];
function toolOf(l){return l.type==='text'?'text':l.type==='path'?'draw':l.type==='vector'?(SOCIAL[l.shape]?'icon':'shape'):'image'}
function layerName(l){return l.type==='text'?'লেখা: '+String(l.text).slice(0,18):l.type==='vector'?vectorName(l.shape):l.type==='path'?'হাতে আঁকা দাগ':l.type==='rect'?(l.label||(l.border?'বর্ডার':'রঙিন বক্স')):l.type==='deco'?'সাজ '+l.t:(l.label||'ছবি')}
function drawPath(c,l){
  c.strokeStyle=l.color;c.lineWidth=l.width;c.lineCap=c.lineJoin='round';c.beginPath();
  var P=l.pts.map(function(q){return[l.x+q[0]*l.w,l.y+q[1]*l.h]}),n=P.length;
  if(l.smooth&&n>2){ /* ফোঁটাগুলোর মধ্য দিয়ে মসৃণ বাঁক */
    var at=function(i){return l.closed?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))]};
    c.moveTo(P[0][0],P[0][1]);
    for(var i=0;i<(l.closed?n:n-1);i++){var a=at(i-1),b=at(i),d=at(i+1),e=at(i+2);c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}
  }else{
    P.forEach(function(q,i){c[i?'lineTo':'moveTo'](q[0],q[1])});
    if(n===1)c.lineTo(P[0][0]+.1,P[0][1]);
  }
  if(l.closed)c.closePath();
  if(l.filled&&n>2){c.fillStyle=l.fillColor||'#ffd166';c.fill()}
  if(!l.noLine)c.stroke();
}
var penMode='brush',penPath=null;
function penDot(p){
  if(!penPath||tpl.layers.indexOf(penPath)<0){penPath={id:'add'+Date.now(),added:true,type:'path',pen:true,smooth:false,color:pen.color,width:pen.width,raw:[]};tpl.layers.push(penPath)}
  penPath.raw=penPath.raw.concat([[p.x,p.y]]);fitPath(penPath,penPath.raw);sel=null;panel();draw();
}
function penEnd(close){
  if(!penPath)return;var l=penPath;penPath=null;
  if(tpl.layers.indexOf(l)<0)return;
  if(l.raw.length<2){removeLayer(l);return}
  delete l.raw;if(close){l.closed=true;l.filled=true;l.fillColor=l.fillColor||'#ffd166'}
  sel=l.id;panel();draw();commit();
}
function fitPath(l,raw){
  var xs=raw.map(function(q){return q[0]}),ys=raw.map(function(q){return q[1]});
  l.x=Math.min.apply(null,xs);l.y=Math.min.apply(null,ys);l.w=Math.max(1,Math.max.apply(null,xs)-l.x);l.h=Math.max(1,Math.max.apply(null,ys)-l.y);
  l.pts=raw.map(function(q){return[(q[0]-l.x)/l.w,(q[1]-l.y)/l.h]});
}
function removeLayer(l){tpl.layers.splice(tpl.layers.indexOf(l),1);sel=null;panel();draw();commit()}
function copyLayer(l){var n=copy(l);delete n.slot;unlock(n);n.x+=30;n.y+=30;addLayer(n)}
function alignBar(l){
  function go(ax,f){return function(){var b=box(l);if(ax==='x')l.x=Math.round((tpl.width-b.w)*f);else l.y=Math.round((tpl.height-b.h)*f+(l.y-b.y));draw();commit()}}
  return el('div',{'class':'acts'},[btn('⇤ বামে',go('x',0)),btn('↔ মাঝে',go('x',.5)),btn('ডানে ⇥',go('x',1)),btn('⤒ উপরে',go('y',0)),btn('↕ মাঝে',go('y',.5)),btn('নিচে ⤓',go('y',1)),
    btn('🔒 লক',function(){l.locked=true;sel=null;stool='layers';panel();draw();commit()})]);
}
function pathField(l){
  var extra=l.pen?[check('মসৃণ বাঁক',l.smooth,function(v){l.smooth=v}),check('মুখ বন্ধ আকৃতি',l.closed,function(v){l.closed=v}),check('ভেতরে রং',l.filled,function(v){l.filled=v}),color('ভেতরের রং',l.fillColor||'#ffd166',function(v){l.fillColor=v;l.filled=true}),check('দাগ লুকান',l.noLine,function(v){l.noLine=v})]:[];
  return field(l,l.pen?'পেন দিয়ে আঁকা':'হাতে আঁকা দাগ',extra.concat([color('রং',l.color,function(v){l.color=v}),range('মোটা',1,60,1,l.width,function(v){l.width=v}),
    range('ঘোরান',-180,180,1,l.rot||0,function(v){l.rot=v}),range('স্বচ্ছতা',.1,1,.05,l.opacity==null?1:l.opacity,function(v){l.opacity=v}),actions(l)]));
}
function layersBox(){
  var rows=tpl.layers.slice().reverse().map(function(l){
    return el('div',{'class':'layer'+(l.id===sel?' on':'')},[
      el('button',{type:'button','class':'lname',text:layerName(l),onclick:function(){sel=l.id;panel();draw()}}),
      btn('⤒',function(){toEnd(l,true)}),btn('▲',function(){shift(l,1)}),btn('▼',function(){shift(l,-1)}),btn('⤓',function(){toEnd(l,false)}),
      btn(l.hidden?'🙈':'👁',function(){l.hidden=!l.hidden;panel();draw();commit()}),
      btn(movable(l)?'🔓':'🔒',function(){if(movable(l))l.locked=true;else unlock(l);sel=l.id;redraw()}),
      btn('🗑',function(){removeLayer(l)})]);
  });
  return el('div',{'class':'field'},[el('h4',{text:'লেয়ার (উপরেরটি সামনে)'}),el('div',{'class':'acts'},[btn('🔓 সব আনলক',function(){tpl.layers.forEach(unlock);redraw()})])].concat(rows.length?[el('div',{'class':'layerlist'},rows)]:[el('p',{'class':'hint',text:'এখনো কিছু যোগ করা হয়নি'})]));
}
function addText(text,size,weight){addLayer({type:'text',label:'লেখা',text:text,x:Math.round(tpl.width*.1),y:Math.round(tpl.height*.4),w:Math.round(tpl.width*.8),size:size,color:'#111827',weight:weight,font:'Hind Siliguri'})}
/* ডিজাইন স্টুডিওতে লিংক থেকে শিরোনাম */
var sn={link:'',msg:'',photo:false,logo:'none',busy:false};
function studioNews(){
  function say(t){sn.msg=t;if(tpl&&tpl.custom&&stool==='text')panel()}
  function chk(){var c=el('input',{type:'checkbox',onchange:function(){sn.photo=c.checked}});c.checked=sn.photo;var l=el('label');l.appendChild(c);l.appendChild(document.createTextNode(' খবরের ছবিও আনো'));return l}
  var inp=el('input',{type:'url',placeholder:'খবরের লিংক পেস্ট করুন',oninput:function(){sn.link=this.value}});inp.value=sn.link;
  var sel2=el('select',{onchange:function(){sn.logo=this.value}},[['none','লোগো ছাড়া'],['mine','আমার লোগো'],['news','খবরের সাইটের লোগো']].map(function(o){return el('option',{value:o[0],text:o[1]})}));sel2.value=sn.logo;
  var go=el('button',{type:'button','class':'btn primary small',text:sn.busy?'আনা হচ্ছে…':'শিরোনাম আনুন',onclick:function(){
    var u=sn.link.trim(),target=tpl;
    if(!/^https?:\/\/\S+\.\S+/i.test(u)){say('সঠিক লিংক দিন');return}
    sn.busy=true;say('খবর আনা হচ্ছে…');
    newsFetch(u).then(function(n){
      sn.busy=false;
      if(!tpl||!tpl.custom||tpl.width!==target.width||tpl.height!==target.height){sn.msg='';return}
      var miss=placeNews(n);say('✅ বসানো হয়েছে। টেনে সরাতে বা লেখা বদলাতে পারবেন।'+miss);
    }).catch(function(e){sn.busy=false;say(e instanceof TypeError?'সংযোগ হলো না। “+ বড় শিরোনাম” দিয়ে নিজে লিখুন।':(e.message||'').replace('নিচের ঘরে লিখে বসান','“+ বড় শিরোনাম” দিয়ে লিখুন'))});
  }});
  if(sn.busy)go.disabled=true;
  return el('div',{'class':'field'},[el('h4',{text:'📰 লিংক থেকে শিরোনাম'}),inp,el('div',{'class':'acts'},[go,sel2,chk()]),el('p',{role:'status',text:sn.msg})]);
}
function placeNews(n){
  var W=tpl.width,H=tpl.height,m=Math.min(W,H),miss='';
  function find(k){return tpl.layers.filter(function(l){return l.news===k})[0]}
  function put(k,o,back){var l=find(k);if(l){l.src=o.src;return l}o.news=k;o.added=true;o.id='news-'+k+'-'+Date.now();if(back)tpl.layers.unshift(o);else tpl.layers.push(o);return o}
  var photo=sn.photo&&n.image;
  if(sn.photo&&!n.image)miss+=' (ছবি পাওয়া যায়নি)';
  if(photo)put('photo',{type:'image',label:'খবরের ছবি',src:n.image,x:0,y:0,w:W,h:Math.round(H*.6),zoom:1,px:0,py:0},true);
  var t=find('head');
  if(t)t.text=n.title;
  else{t={type:'text',news:'head',added:true,id:'news-head-'+Date.now(),label:'শিরোনাম',text:n.title,x:Math.round(W*.07),y:Math.round(H*(photo?.64:.3)),w:Math.round(W*.86),h:Math.round(H*(photo?.3:.4)),size:Math.round(m*.065),color:'#111827',weight:700,font:'Hind Siliguri'};tpl.layers.push(t)}
  var src=sn.logo==='mine'?logo():sn.logo==='news'?n.logo:'';
  if(sn.logo!=='none'&&!src)miss+=sn.logo==='mine'?' (আগে “নাম ও লোগো” থেকে লোগো দিন)':' (ওই সাইটের লোগো পাওয়া যায়নি)';
  if(src){var d=Math.round(m*.14);put('logo',{type:'image',label:'লোগো',src:src,fit:'contain',x:W-d-30,y:30,w:d,h:d,zoom:1,px:0,py:0})}
  sel=t.id;var cur=tpl;assets(cur).then(function(){if(tpl===cur){panel();draw();commit()}});
  return miss;
}
function studioPanel(p){
  p.appendChild(el('div',{'class':'toolbar'},TOOLS.map(function(t){
    var b=el('button',{type:'button','class':'tool'+(stool===t[0]?' on':''),onclick:function(){penEnd();stool=t[0];if(stool==='draw')sel=null;panel();draw()}},[el('i',{text:t[1]}),el('span',{text:t[2]})]);return b;
  })));
  cv.style.cursor=stool==='draw'?'crosshair':'';
  if(stool==='text')p.appendChild(studioNews());
  if(stool==='text')p.appendChild(el('div',{'class':'acts'},[btn('+ বড় শিরোনাম',function(){addText('বড় শিরোনাম',90,700)}),btn('+ উপশিরোনাম',function(){addText('উপশিরোনাম',56,700)}),btn('+ সাধারণ লেখা',function(){addText('এখানে লিখুন',38,500)})]));
  if(stool==='image')p.appendChild(el('div',{'class':'field'},[el('h4',{text:'+ ছবি যোগ করুন'}),filePick(function(d){addLayer({type:'image',label:'ছবি',src:d,fit:'contain',x:Math.round(tpl.width*.2),y:Math.round(tpl.height*.2),w:Math.round(tpl.width*.6),h:Math.round(tpl.width*.6),zoom:1,px:0,py:0})})]));
  if(stool==='shape')p.appendChild(vectorBox()[0]);
  if(stool==='icon')p.appendChild(vectorBox()[1]);
  if(stool==='sticker')extraFields(p);
  if(stool==='draw')p.appendChild(el('div',{'class':'acts'},[['brush','🖌️ তুলি'],['pen','✒️ পেন টুল']].map(function(o){var b=btn(o[1],function(){penEnd();penMode=o[0];panel();draw()});if(penMode===o[0])b.classList.add('on');return b})));
  if(stool==='draw'&&penMode==='pen')p.appendChild(el('div',{'class':'acts'},[btn('✔ শেষ করুন',function(){penEnd()}),btn('⬠ বন্ধ করে রং দিন',function(){penEnd(true)}),btn('↶ শেষ ফোঁটা মুছুন',function(){if(!penPath)return;penPath.raw.pop();if(!penPath.raw.length){var l=penPath;penPath=null;removeLayer(l);return}fitPath(penPath,penPath.raw);draw()})]));
  if(stool==='draw')p.appendChild(el('div',{'class':'field'},[el('h4',{text:penMode==='pen'?'ক্যানভাসে একটি একটি করে ফোঁটা দিন, তারপর “শেষ করুন”':'ক্যানভাসে আঙুল বা মাউস টেনে আঁকুন'}),color('কলমের রং',pen.color,function(v){pen.color=v}),range('মোটা',2,60,1,pen.width,function(v){pen.width=v})]));
  if(stool==='bg'){colorFields(p);customTools(p)}
  if(stool==='layers')p.appendChild(layersBox());
  tpl.layers.forEach(function(l){
    if(!movable(l)||(stool!=='layers'&&toolOf(l)!==stool)||(stool==='layers'&&l.id!==sel))return;
    p.appendChild(anyField(l));
  });
  mark();
}
document.addEventListener('keydown',function(e){
  if(!tpl||$('editor').hidden||/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName))return;
  var k=e.key.toLowerCase(),l=byId(sel);
  if(k==='t'||e.code==='KeyT'){e.preventDefault();transform();return}
  if(before&&(k==='enter'||k==='escape')){e.preventDefault();endTransform(k==='enter');return}
  if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){e.preventDefault();step(k==='y'||e.shiftKey?1:-1);return}
  if(!l)return;
  var d=e.shiftKey?10:1,mv={arrowleft:[-d,0],arrowright:[d,0],arrowup:[0,-d],arrowdown:[0,d]}[k];
  if(mv&&movable(l)){e.preventDefault();l.x+=mv[0];l.y+=mv[1];draw();commit()}
  else if(k==='delete'||k==='backspace'){e.preventDefault();removeLayer(l)}
  else if((e.ctrlKey||e.metaKey)&&k==='d'){e.preventDefault();copyLayer(l)}
});
function studioMode(on){
  if(on&&!$('studio-css'))document.head.appendChild(el('style',{id:'studio-css',text:'body.studio .panel .tabs,body.studio .bulk,body.studio .foot,body.studio .ad{display:none!important}body.studio .wrap{max-width:1400px}.toolbar{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:12px}.tool{font:inherit;display:grid;justify-items:center;gap:2px;padding:8px 2px;border:1px solid var(--line);border-radius:10px;background:#fff;color:inherit;cursor:pointer}.tool i{font-style:normal;font-size:20px}.tool span{font-size:12px}.tool.on{background:#1c2230;color:#fff}.layer{display:flex;gap:4px;align-items:center;padding:5px 0;border-bottom:1px solid var(--line)}.layer .lname{flex:1;min-width:0;text-align:left;font:inherit;font-size:13px;border:0;background:none;color:inherit;cursor:pointer;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.layer.on .lname{font-weight:700;color:var(--brand)}@media(min-width:801px){body.studio .editor{grid-template-columns:minmax(0,1fr) 400px}}'}));
  document.body.classList.toggle('studio',on);
}

function route(){
  autoSave();note('');fromLink();
  var adm=/^#\/admin(\/|$)/.test(location.hash);document.body.classList.toggle('editing',adm||/^#\/editor\//.test(location.hash));if($('posts'))$('posts').hidden=adm||/^#\/editor\//.test(location.hash);if($('extra'))$('extra').hidden=$('posts').hidden;$('admin').hidden=!adm;if(adm)premPicker();
  if(adm){studioMode(false);tpl=null;$('home').hidden=true;$('editor').hidden=true;return}
  var m=location.hash.match(/^#\/editor\/(.+)$/);
  var item=location.hash==='#/studio'?customItem('custom-1080x1080'):m&&(customItem(m[1])||list.filter(function(i){return i.id===m[1]})[0]);
  var studio=!!(item&&item.data&&item.data.custom);studioMode(studio);
  if(studio){stool='text';document.body.classList.add('editing');if($('posts'))$('posts').hidden=true;if($('extra'))$('extra').hidden=true}
  if(item)open(item);else home();
}
function footer(){
  var p=CFG.plans||{},n=(CFG.whatsapp||'').replace(/\D/g,''),names={1:'১ মাস',3:'৩ মাস',6:'৬ মাস',12:'১২ মাস'};
  if($('fwa')&&n){$('fwa').href='https://wa.me/'+n;$('fwa').textContent='+'+n}
  var t=[1,3,6,12].filter(function(m){return p[m]}).map(function(m){return names[m]+' '+p[m]}).join(' · ');
  if($('fprices')&&t)$('fprices').textContent=t;
}
function start(){
  footer();
  if(!$('cv'))return;
  cv=$('cv');ctx=cv.getContext('2d');
  cv.onpointerdown=ptDown;cv.onpointermove=ptMove;cv.onpointerup=cv.onpointercancel=ptUp;window.addEventListener('resize',function(){if(!$('editor').hidden)draw()});
  $('undo').onclick=function(){step(-1)};$('redo').onclick=function(){step(1)};
  $('share').onclick=share;$('save').onclick=saveDesign;var l=$('load');
  if(l.tagName==='INPUT'){var nb=el('button',{type:'button','class':'btn small',id:'load',text:'ডিজাইন খুলুন'});l.parentNode.parentNode.replaceChild(nb,l.parentNode);l=nb}
  l.onclick=openDesign;
  document.head.appendChild(el('style',{text:'.fav{position:absolute;top:6px;right:6px;z-index:1;width:36px;height:36px;display:flex!important;align-items:center;justify-content:center;padding:0!important;border-radius:50%;background:rgba(255,255,255,.92);color:#b45309;font-size:21px;line-height:1;box-shadow:0 2px 6px rgba(0,0,0,.25);cursor:pointer}#fresh-sec .card:after{top:48px!important}#mine-sec{scroll-margin-top:90px}#mine-sec h3{font-size:16px;margin:14px 0 8px}.minerow{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x proximity}.minerow>.card{flex:0 0 140px;scroll-snap-align:start}.minerow .card span:not(.fav){font-size:13px;padding:6px 8px}'}));
  siteSetup();quickBar();sectionSetup();floatPanel();inAppWarn();
  $('editor').addEventListener('input',autoLater);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')autoSave()});
  window.addEventListener('pagehide',autoSave);
  $('dl').onclick=download;
  $('start').onclick=function(){$('search').scrollIntoView({behavior:'smooth',block:'start'})};
  $('reset').onclick=function(){if(!orig)return;var t=prepare(orig);$('size').value='';assets(t).then(function(){sel=null;tpl=t;panel();draw();commit()})};
  $('t-text').onclick=function(){tab='text';if(tpl)panel()};
  $('t-image').onclick=function(){tab='image';if(tpl)panel()};
  $('t-color').onclick=function(){tab='color';if(tpl)panel()};
  $('open-plans').onclick=$('badge').onclick=function(){openPlans()};
  $('close').onclick=function(){$('modal').hidden=true};
  $('modal').onclick=function(e){if(e.target===this)this.hidden=true};
  $('logout').onclick=logout;$('activate').onclick=activate;$('a-make').onclick=makeLine;$('size').onchange=changeSize;$('bulk-go').onclick=bulk;$('bulk-text').oninput=bulkCount;$('bulk-demo').onclick=function(){$('bulk-text').value='ঢাকায় আজ ভারী বৃষ্টি\nপদ্মা সেতুতে যান চলাচল স্বাভাবিক\nনতুন শিক্ষাবর্ষ শুরু হচ্ছে জানুয়ারিতে';bulkCount()};$('a-pinmail').onclick=function(){sendPin(lastPin,this)};ledgerSetup();$('a-email').oninput=function(){$('a-pin').value=''};$('a-copy').onclick=copyLine;setInterval(function(){if(plan.premium)tick()},1000);
  cv.oncontextmenu=function(e){e.preventDefault()};
  $('price').textContent=CFG.price||'যোগাযোগ করুন';
  if(CFG.whatsapp){$('buy').href='https://wa.me/'+CFG.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent('আমি প্রিমিয়াম নিতে চাই। আমার ইমেইল: ');$('buy').hidden=false}
  if(CFG.payinfo)$('payinfo').textContent=CFG.payinfo;
  restorePlan();offerSetup();
  var src=repoBase?getJSON(repoBase+'templates/index.json'):Promise.resolve(null);
  var pl=loadPrem();
  src.then(function(d){return pl.then(function(){return d})},function(err){return pl.then(function(){throw err})}).then(function(d){
    list=d?d.templates:DEMO.map(function(t){return{id:t.id,name:t.name,category:t.category,data:t}});
    addFrames();window.onhashchange=route;route();
  }).catch(function(){
    list=DEMO.map(function(t){return{id:t.id,name:t.name,category:t.category,data:t}});
    addFrames();window.onhashchange=route;route();
    note('GitHub থেকে টেমপ্লেট আনা যায়নি, তাই ডেমো টেমপ্লেট দেখানো হচ্ছে। NC_CONFIG মিলিয়ে দেখুন।');
  });
}
start();
})();

(function(){
var body=document.getElementById('postbody');if(!body)return;
var $=function(i){return document.getElementById(i)},here=location.href.split(/[?#]/)[0];
if($('readtime'))$('readtime').textContent=Math.max(1,Math.round(body.textContent.trim().split(/\s+/).length/180)).toLocaleString('bn-BD')+' মিনিটে পড়া যায়';
if($('sh-fb')){
  $('sh-fb').href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(here);
  $('sh-wa').href='https://wa.me/?text='+encodeURIComponent(document.title+' '+here);
  $('sh-copy').onclick=function(){var b=this;if(navigator.clipboard)navigator.clipboard.writeText(here).then(function(){b.textContent='কপি হয়েছে ✓'})};
}
var box=$('related');if(!box)return;
fetch('/feeds/posts/summary?alt=json&max-results=7').then(function(r){return r.json()}).then(function(d){
  var list=box.querySelector('.rel'),n=0;
  (d.feed.entry||[]).forEach(function(en){
    var link=(en.link||[]).filter(function(l){return l.rel==='alternate'})[0];
    if(!link||n>=3||link.href.split('//')[1]===here.split('//')[1])return;
    var a=document.createElement('a');a.href=link.href;a.className='post';
    if(en.media$thumbnail){var im=document.createElement('img');im.src=en.media$thumbnail.url.replace(/\/s72[^\/]*\//,'/w480-h270-c/');im.alt='';im.className='thumb';a.appendChild(im)}
    var h=document.createElement('h3');h.textContent=en.title.$t;a.appendChild(h);list.appendChild(a);n++;
  });
  box.hidden=!n;
}).catch(function(){});
})();
